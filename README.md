# Finity

A finance dashboard for historical stock performance across seven sectors —
**Technology, Finance, Consumer Goods, Media, Healthcare, Telecom, Energy** —
backed by Yahoo Finance data (via [`yfinance`](https://github.com/ranaroussi/yfinance)).

- **FastAPI** backend (`backend/`) — fetches, caches, and shapes Yahoo Finance data
- **Next.js** frontend (`frontend/`) — interactive charts with Recharts

## Features

- Sector tabs with 6 leading stocks each: last close, day change, 3-month sparkline
- Price chart with volume for any stock, ranges **5D · 1M · 3M · 6M · YTD · 1Y · 5Y · MAX**
- Hover crosshair tooltip with open/high/low/close/volume, plus a data table
- **Compare sector** view: every stock in the sector indexed to % change on one axis
- Sector performance overview (sector ETF returns: XLK, XLF, XLP, XLC, XLV, IYZ, XLE)
- Look up any ticker Yahoo knows (`TSLA`, `^GSPC`, `BTC-USD`, …)
- Light and dark mode follow the OS setting

## Run it

Requires [uv](https://docs.astral.sh/uv/) and [pnpm](https://pnpm.io/).

```bash
./dev.sh
```

Or run them separately:

```bash
cd backend && uv run uvicorn app.main:app --reload --port 8000
cd frontend && pnpm install && pnpm dev
```

Open http://localhost:3000. The Next.js app proxies `/api/*` to the backend;
set `FINITY_API_URL` to point it elsewhere.

## API

| Endpoint | Description |
|---|---|
| `GET /api/sectors` | Sectors and their tickers |
| `GET /api/sectors/{id}/quotes` | Latest close, day change, 52-week range, sparkline |
| `GET /api/sectors/{id}/performance?range=1y` | % change series for every stock in the sector |
| `GET /api/overview?range=1y` | Sector ETF performance |
| `GET /api/history/{symbol}?range=1y` | OHLCV history for any symbol |

`range` is one of `5d, 1mo, 3mo, 6mo, ytd, 1y, 5y, max`. Interactive docs at
http://localhost:8000/docs.

Responses are cached in memory (2 min for quotes/intraday, 15 min for daily
history) to stay friendly to Yahoo's rate limits. Edit the stock universe in
`backend/app/sectors.py`.

> Yahoo Finance data is unofficial and for personal/research use. Not investment advice.
