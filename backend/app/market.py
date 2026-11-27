"""Thin, cached wrapper around yfinance."""

from __future__ import annotations

import math
import threading
import time
from collections.abc import Callable
from typing import Any, TypeVar

import pandas as pd
import yfinance as yf

T = TypeVar("T")

# UI range -> (yfinance period, interval)
RANGES: dict[str, tuple[str, str]] = {
    "5d": ("5d", "30m"),
    "1mo": ("1mo", "1d"),
    "3mo": ("3mo", "1d"),
    "6mo": ("6mo", "1d"),
    "ytd": ("ytd", "1d"),
    "1y": ("1y", "1d"),
    "5y": ("5y", "1wk"),
    "max": ("max", "1mo"),
}

INTRADAY = {"5d"}


class DataUnavailable(Exception):
    pass


class TTLCache:
    def __init__(self) -> None:
        self._data: dict[Any, tuple[float, Any]] = {}
        self._lock = threading.Lock()

    def get_or_set(self, key: Any, ttl: float, fn: Callable[[], T]) -> T:
        now = time.monotonic()
        with self._lock:
            hit = self._data.get(key)
            if hit and hit[0] > now:
                return hit[1]
        value = fn()
        with self._lock:
            self._data[key] = (now + ttl, value)
        return value


_cache = TTLCache()


def _ttl_for(range_: str) -> float:
    return 120 if range_ in INTRADAY else 900


def _ts(index_value: pd.Timestamp) -> int:
    """Pandas timestamp -> epoch milliseconds."""
    return int(pd.Timestamp(index_value).timestamp() * 1000)


def _num(x: Any, digits: int = 4) -> float | None:
    if x is None:
        return None
    try:
        f = float(x)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(f) or math.isinf(f) else round(f, digits)


def _download_closes(symbols: list[str], range_: str) -> pd.DataFrame:
    """Adjusted closes for many symbols at once: index=time, columns=symbols."""
    period, interval = RANGES[range_]

    def fetch() -> pd.DataFrame:
        df = yf.download(
            symbols,
            period=period,
            interval=interval,
            auto_adjust=True,
            progress=False,
            threads=True,
            group_by="column",
        )
        if df is None or df.empty:
            raise DataUnavailable(f"No data for {', '.join(symbols)}")
        closes = df["Close"]
        if isinstance(closes, pd.Series):
            closes = closes.to_frame(name=symbols[0])
        return closes.dropna(how="all")

    return _cache.get_or_set(("closes", tuple(sorted(symbols)), range_), _ttl_for(range_), fetch)


def history(symbol: str, range_: str) -> dict[str, Any]:
    period, interval = RANGES[range_]

    def fetch() -> dict[str, Any]:
        df = yf.Ticker(symbol).history(period=period, interval=interval, auto_adjust=True)
        if df is None or df.empty:
            raise DataUnavailable(f"No history for {symbol}")
        df = df.dropna(subset=["Close"])
        points = [
            {
                "t": _ts(idx),
                "open": _num(row["Open"]),
                "high": _num(row["High"]),
                "low": _num(row["Low"]),
                "close": _num(row["Close"]),
                "volume": int(row["Volume"]) if not math.isnan(row["Volume"]) else 0,
            }
            for idx, row in df.iterrows()
        ]
        first, last = points[0]["close"], points[-1]["close"]
        change = (last - first) if first and last else None
        return {
            "symbol": symbol,
            "range": range_,
            "interval": interval,
            "points": points,
            "summary": {
                "first": first,
                "last": last,
                "change": _num(change),
                "changePct": _num(change / first * 100 if change is not None else None, 2),
                "high": _num(df["High"].max()),
                "low": _num(df["Low"].min()),
            },
        }

    return _cache.get_or_set(("history", symbol, range_), _ttl_for(range_), fetch)


def quotes(symbols: list[str], names: dict[str, str]) -> list[dict[str, Any]]:
    """Latest price, day change, 52-week range and a 3-month sparkline per symbol."""

    def fetch() -> list[dict[str, Any]]:
        closes = _download_closes(symbols, "1y")
        out = []
        for sym in symbols:
            if sym not in closes:
                continue
            s = closes[sym].dropna()
            if len(s) < 2:
                continue
            last, prev = float(s.iloc[-1]), float(s.iloc[-2])
            spark = s.iloc[-63:]
            out.append(
                {
                    "symbol": sym,
                    "name": names.get(sym, sym),
                    "price": _num(last, 2),
                    "change": _num(last - prev, 2),
                    "changePct": _num((last - prev) / prev * 100, 2),
                    "high52": _num(s.max(), 2),
                    "low52": _num(s.min(), 2),
                    "asOf": _ts(s.index[-1]),
                    "spark": [_num(v, 2) for v in spark.tolist()],
                }
            )
        return out

    return _cache.get_or_set(("quotes", tuple(symbols)), 120, fetch)


def normalized(symbols: list[str], range_: str) -> dict[str, Any]:
    """Each symbol's % change from its first close in the range, on a shared time axis."""
    closes = _download_closes(symbols, range_)
    present = [s for s in symbols if s in closes and closes[s].notna().any()]
    if not present:
        raise DataUnavailable("No data for requested symbols")

    base = {s: closes[s].dropna().iloc[0] for s in present}
    points = []
    for idx, row in closes[present].iterrows():
        p: dict[str, Any] = {"t": _ts(idx)}
        for s in present:
            p[s] = _num((row[s] / base[s] - 1) * 100, 2)
        points.append(p)

    returns = {}
    for s in present:
        series = closes[s].dropna()
        returns[s] = _num((series.iloc[-1] / series.iloc[0] - 1) * 100, 2)

    return {"range": range_, "symbols": present, "points": points, "returns": returns}
