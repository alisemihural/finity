"use client";

import type { Quote } from "@/lib/api";
import { fmtPct, fmtPrice } from "@/lib/format";
import { seriesVar } from "./CompareChart";

function Sparkline({ values, color }: { values: (number | null)[]; color: string }) {
  const v = values.filter((x): x is number => x != null);
  if (v.length < 2) return null;
  const w = 72, h = 24;
  const min = Math.min(...v), max = Math.max(...v);
  const span = max - min || 1;
  const d = v
    .map((y, i) => `${i ? "L" : "M"}${((i / (v.length - 1)) * w).toFixed(1)},${(h - 2 - ((y - min) / span) * (h - 4)).toFixed(1)}`)
    .join("");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="spark">
      <path d={d} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

export function Delta({ pct, abs }: { pct: number | null | undefined; abs?: number | null }) {
  if (pct == null) return <span className="muted">—</span>;
  const up = pct >= 0;
  return (
    <span className={up ? "delta up" : "delta down"}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      {abs != null && <span>{abs >= 0 ? "+" : "−"}{Math.abs(abs).toFixed(2)}</span>}
      <span>{abs != null ? `(${fmtPct(pct)})` : fmtPct(pct)}</span>
    </span>
  );
}

interface Props {
  quotes: Quote[] | null;
  order: string[];
  selected: string;
  onSelect: (symbol: string) => void;
  loading: boolean;
}

export default function TickerList({ quotes, order, selected, onSelect, loading }: Props) {
  if (!quotes) {
    return (
      <ul className="tickers">
        {order.map((s) => (
          <li key={s}><div className="ticker skeleton" /></li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={loading ? "tickers is-loading" : "tickers"}>
      {quotes.map((q) => (
        <li key={q.symbol}>
          <button
            type="button"
            className={q.symbol === selected ? "ticker active" : "ticker"}
            onClick={() => onSelect(q.symbol)}
            aria-pressed={q.symbol === selected}
          >
            <span className="ticker-id">
              <span className="ticker-sym">
                <span className="swatch" style={{ background: seriesVar(Math.max(0, order.indexOf(q.symbol))) }} />
                {q.symbol}
              </span>
              <span className="ticker-name">{q.name}</span>
            </span>
            <Sparkline values={q.spark} color="var(--text-secondary)" />
            <span className="ticker-price">
              <span className="num">{fmtPrice(q.price)}</span>
              <Delta pct={q.changePct} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
