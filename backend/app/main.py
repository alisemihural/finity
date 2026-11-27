"""Finity API — sector stock data from Yahoo Finance."""

import os
import re
from typing import Literal

from fastapi import FastAPI, HTTPException, Path, Query
from fastapi.middleware.cors import CORSMiddleware

from . import market
from .sectors import KNOWN_NAMES, SECTOR_BY_ID, SECTORS

app = FastAPI(title="Finity API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("FINITY_CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_methods=["GET"],
    allow_headers=["*"],
)

RangeParam = Literal["5d", "1mo", "3mo", "6mo", "ytd", "1y", "5y", "max"]
SYMBOL_RE = re.compile(r"^[A-Z0-9.\-^=]{1,15}$")


def _sector_or_404(sector_id: str):
    sector = SECTOR_BY_ID.get(sector_id)
    if not sector:
        raise HTTPException(404, f"Unknown sector '{sector_id}'")
    return sector


def _run(fn, *args):
    try:
        return fn(*args)
    except market.DataUnavailable as e:
        raise HTTPException(404, str(e)) from e
    except HTTPException:
        raise
    except Exception as e:  # network errors, Yahoo rate limits, etc.
        raise HTTPException(502, f"Upstream data error: {e}") from e


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/sectors")
def sectors():
    return [
        {
            "id": s.id,
            "name": s.name,
            "etf": s.etf,
            "tickers": [{"symbol": sym, "name": name} for sym, name in s.tickers.items()],
        }
        for s in SECTORS
    ]


@app.get("/api/sectors/{sector_id}/quotes")
def sector_quotes(sector_id: str):
    sector = _sector_or_404(sector_id)
    return _run(market.quotes, list(sector.tickers), KNOWN_NAMES)


@app.get("/api/sectors/{sector_id}/performance")
def sector_performance(sector_id: str, range: RangeParam = "1y"):
    sector = _sector_or_404(sector_id)
    return _run(market.normalized, list(sector.tickers), range)


@app.get("/api/overview")
def overview(range: RangeParam = "1y"):
    """Sector ETF performance over the range, for the cross-sector comparison."""
    etfs = [s.etf for s in SECTORS]
    data = _run(market.normalized, etfs, range)
    by_etf = {s.etf: s for s in SECTORS}
    data["sectors"] = [
        {"id": by_etf[e].id, "name": by_etf[e].name, "etf": e, "return": data["returns"].get(e)}
        for e in data["symbols"]
    ]
    return data


@app.get("/api/history/{symbol}")
def history(
    symbol: str = Path(..., min_length=1, max_length=15),
    range: RangeParam = Query("1y"),
):
    symbol = symbol.upper()
    if not SYMBOL_RE.match(symbol):
        raise HTTPException(400, "Invalid symbol")
    data = _run(market.history, symbol, range)
    return {**data, "name": KNOWN_NAMES.get(symbol, symbol)}
