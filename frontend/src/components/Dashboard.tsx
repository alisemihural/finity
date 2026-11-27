"use client";

import { FormEvent, useMemo, useState } from "react";
import { api, RANGES, type History, type Overview, type Performance, type Quote, type RangeId, type Sector } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { fmtCompact, fmtDate, fmtPrice } from "@/lib/format";
import PriceChart from "./PriceChart";
import CompareChart from "./CompareChart";
import SectorOverview from "./SectorOverview";
import TickerList, { Delta } from "./TickerList";

type View = "price" | "compare";

export default function Dashboard() {
  const [sectorId, setSectorId] = useState("tech");
  const [symbol, setSymbol] = useState("AAPL");
  const [range, setRange] = useState<RangeId>("1y");
  const [view, setView] = useState<View>("price");
  const [search, setSearch] = useState("");

  const sectors = useFetch<Sector[]>(api.sectors());
  const overview = useFetch<Overview>(api.overview(range));
  const quotes = useFetch<Quote[]>(api.quotes(sectorId));
  const history = useFetch<History>(view === "price" ? api.history(symbol, range) : null);
  const perf = useFetch<Performance>(view === "compare" ? api.performance(sectorId, range) : null);

  const sector = sectors.data?.find((s) => s.id === sectorId);
  const order = useMemo(() => sector?.tickers.map((t) => t.symbol) ?? [], [sector]);
  const quote = quotes.data?.find((q) => q.symbol === symbol);

  function selectSector(id: string) {
    setSectorId(id);
    const s = sectors.data?.find((x) => x.id === id);
    if (s) setSymbol(s.tickers[0].symbol);
  }

  function selectSymbol(sym: string) {
    setSymbol(sym);
    setView("price");
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const sym = search.trim().toUpperCase();
    if (!sym) return;
    const home = sectors.data?.find((s) => s.tickers.some((t) => t.symbol === sym));
    if (home) setSectorId(home.id);
    selectSymbol(sym);
    setSearch("");
  }

  const h = history.data?.symbol === symbol ? history.data : null;
  const title = h?.name ?? quote?.name ?? sector?.tickers.find((t) => t.symbol === symbol)?.name ?? symbol;
  const rangeLabel = RANGES.find((r) => r.id === range)!.label;

  return (
    <div className="viz-root app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">∞</span>
          <span className="brand-name">finity</span>
        </div>
        <form className="search" onSubmit={onSearch} role="search">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Look up any ticker — e.g. TSLA, AMZN, ^GSPC"
            aria-label="Ticker symbol"
            spellCheck={false}
          />
        </form>
      </header>

      <main className="layout">
        <section className="card overview-card" aria-labelledby="overview-h">
          <div className="card-head">
            <h2 id="overview-h">Sector performance</h2>
            <span className="muted">{rangeLabel} return · sector ETF</span>
          </div>
          {overview.error && <p className="error">{overview.error}</p>}
          {overview.data ? (
            <SectorOverview data={overview.data} selected={sectorId} onSelect={selectSector} />
          ) : (
            !overview.error && <div className="skeleton block" style={{ height: 240 }} />
          )}
        </section>

        <nav className="sector-tabs" aria-label="Sectors">
          {(sectors.data ?? []).map((s) => (
            <button
              key={s.id}
              type="button"
              className={s.id === sectorId ? "tab active" : "tab"}
              onClick={() => selectSector(s.id)}
              aria-current={s.id === sectorId}
            >
              {s.name}
            </button>
          ))}
        </nav>

        <aside className="card list-card" aria-label={`${sector?.name ?? ""} stocks`}>
          <div className="card-head">
            <h2>{sector?.name ?? "Stocks"}</h2>
            <span className="muted">Last close · day change</span>
          </div>
          {quotes.error && <p className="error">{quotes.error}</p>}
          <TickerList quotes={quotes.data} order={order} selected={symbol} onSelect={selectSymbol} loading={quotes.loading} />
        </aside>

        <section className="card chart-card" aria-label="Chart">
          <div className="chart-head">
            {view === "price" ? (
              <div>
                <div className="chart-title">
                  <h1>{symbol}</h1>
                  <span className="muted">{title}</span>
                </div>
                <div className="chart-price">
                  <span className="hero num">{fmtPrice(h?.summary.last ?? quote?.price)}</span>
                  {h && <Delta pct={h.summary.changePct} abs={h.summary.change} />}
                  {h && <span className="muted">{rangeLabel}</span>}
                </div>
              </div>
            ) : (
              <div>
                <div className="chart-title">
                  <h1>{sector?.name}</h1>
                  <span className="muted">% change since start of range</span>
                </div>
              </div>
            )}
            <div className="controls">
              <div className="segmented" role="group" aria-label="View">
                <button type="button" className={view === "price" ? "active" : ""} onClick={() => setView("price")}>Price</button>
                <button type="button" className={view === "compare" ? "active" : ""} onClick={() => setView("compare")}>Compare sector</button>
              </div>
              <div className="segmented" role="group" aria-label="Time range">
                {RANGES.map((r) => (
                  <button key={r.id} type="button" className={r.id === range ? "active" : ""} onClick={() => setRange(r.id)}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {view === "price" ? (
            <>
              {history.error && <p className="error">Couldn’t load {symbol}: {history.error}</p>}
              {h && !history.error ? (
                <div className={history.loading ? "is-loading" : ""}>
                  <PriceChart data={h} />
                  <dl className="stats">
                    <div><dt>{rangeLabel} high</dt><dd className="num">{fmtPrice(h.summary.high)}</dd></div>
                    <div><dt>{rangeLabel} low</dt><dd className="num">{fmtPrice(h.summary.low)}</dd></div>
                    <div><dt>52-wk closing high</dt><dd className="num">{fmtPrice(quote?.high52)}</dd></div>
                    <div><dt>52-wk closing low</dt><dd className="num">{fmtPrice(quote?.low52)}</dd></div>
                    <div><dt>Avg volume</dt><dd className="num">{fmtCompact(h.points.reduce((a, p) => a + p.volume, 0) / h.points.length)}</dd></div>
                  </dl>
                  <PriceTable data={h} />
                </div>
              ) : (
                !history.error && <div className="skeleton block" style={{ height: 412 }} />
              )}
            </>
          ) : (
            <>
              {perf.error && <p className="error">{perf.error}</p>}
              {perf.data && !perf.error ? (
                <div className={perf.loading ? "is-loading" : ""}>
                  <CompareChart data={perf.data} order={order} highlight={order.includes(symbol) ? symbol : undefined} onSelect={selectSymbol} />
                </div>
              ) : (
                !perf.error && <div className="skeleton block" style={{ height: 420 }} />
              )}
            </>
          )}
        </section>
      </main>

      <footer className="footer muted">
        Data from Yahoo Finance via yfinance. Prices are split- and dividend-adjusted and may be delayed. Not investment advice.
      </footer>
    </div>
  );
}

function PriceTable({ data }: { data: History }) {
  const rows = data.points.slice(-30).reverse();
  return (
    <details className="data-table">
      <summary>Data table (latest {rows.length} of {data.points.length} points)</summary>
      <div className="table-scroll">
        <table>
          <thead>
            <tr><th>Date</th><th>Open</th><th>High</th><th>Low</th><th>Close</th><th>Volume</th></tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.t}>
                <td>{fmtDate(p.t, data.range)}</td>
                <td>{fmtPrice(p.open)}</td>
                <td>{fmtPrice(p.high)}</td>
                <td>{fmtPrice(p.low)}</td>
                <td>{fmtPrice(p.close)}</td>
                <td>{fmtCompact(p.volume)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

