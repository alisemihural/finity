"""Sector universe: the tickers Finity tracks, grouped by sector."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Sector:
    id: str
    name: str
    etf: str  # benchmark ETF used for the sector overview
    tickers: dict[str, str]  # symbol -> display name


SECTORS: list[Sector] = [
    Sector(
        id="tech",
        name="Technology",
        etf="XLK",
        tickers={
            "AAPL": "Apple",
            "MSFT": "Microsoft",
            "NVDA": "NVIDIA",
            "GOOGL": "Alphabet",
            "META": "Meta Platforms",
            "AVGO": "Broadcom",
        },
    ),
    Sector(
        id="finance",
        name="Finance",
        etf="XLF",
        tickers={
            "JPM": "JPMorgan Chase",
            "BAC": "Bank of America",
            "GS": "Goldman Sachs",
            "MS": "Morgan Stanley",
            "V": "Visa",
            "BRK-B": "Berkshire Hathaway",
        },
    ),
    Sector(
        id="consumer",
        name="Consumer Goods",
        etf="XLP",
        tickers={
            "PG": "Procter & Gamble",
            "KO": "Coca-Cola",
            "PEP": "PepsiCo",
            "WMT": "Walmart",
            "COST": "Costco",
            "NKE": "Nike",
        },
    ),
    Sector(
        id="media",
        name="Media",
        etf="XLC",
        tickers={
            "DIS": "Walt Disney",
            "NFLX": "Netflix",
            "CMCSA": "Comcast",
            "FOXA": "Fox Corporation",
            "TTWO": "Take-Two Interactive",
            "SPOT": "Spotify",
        },
    ),
    Sector(
        id="healthcare",
        name="Healthcare",
        etf="XLV",
        tickers={
            "JNJ": "Johnson & Johnson",
            "UNH": "UnitedHealth",
            "LLY": "Eli Lilly",
            "PFE": "Pfizer",
            "MRK": "Merck",
            "ABBV": "AbbVie",
        },
    ),
    Sector(
        id="telecom",
        name="Telecom",
        etf="IYZ",
        tickers={
            "T": "AT&T",
            "VZ": "Verizon",
            "TMUS": "T-Mobile US",
            "CHTR": "Charter Communications",
            "CSCO": "Cisco",
            "AMT": "American Tower",
        },
    ),
    Sector(
        id="energy",
        name="Energy",
        etf="XLE",
        tickers={
            "XOM": "Exxon Mobil",
            "CVX": "Chevron",
            "COP": "ConocoPhillips",
            "SLB": "Schlumberger",
            "EOG": "EOG Resources",
            "OXY": "Occidental Petroleum",
        },
    ),
]

SECTOR_BY_ID: dict[str, Sector] = {s.id: s for s in SECTORS}

# All known symbols -> display names (including the benchmark ETFs).
KNOWN_NAMES: dict[str, str] = {
    **{sym: name for s in SECTORS for sym, name in s.tickers.items()},
    **{s.etf: f"{s.name} sector ETF" for s in SECTORS},
}
