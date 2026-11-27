"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Performance, RangeId } from "@/lib/api";
import { fmtDate, fmtPct, fmtTick } from "@/lib/format";

/** Fixed categorical order — color follows the ticker's slot in its sector, never its rank. */
export const seriesVar = (i: number) => `var(--series-${(i % 8) + 1})`;

const axisTick = { fill: "var(--text-muted)", fontSize: 12 };

interface TipProps {
  active?: boolean;
  payload?: { dataKey: string; value: number | null; color: string }[];
  label?: number;
  range: RangeId;
}

function CompareTooltip({ active, payload, label, range }: TipProps) {
  if (!active || !payload?.length || label == null) return null;
  const rows = [...payload].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
  return (
    <div className="tooltip">
      <div className="tooltip-title">{fmtDate(label, range)}</div>
      <ul className="tooltip-list">
        {rows.map((r) => (
          <li key={r.dataKey}>
            <span className="swatch" style={{ background: r.color }} />
            <span className="tooltip-sym">{r.dataKey}</span>
            <span className="num">{fmtPct(r.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface Props {
  data: Performance;
  /** Full sector ordering; determines each symbol's color slot. */
  order: string[];
  highlight?: string;
  onSelect?: (symbol: string) => void;
}

export default function CompareChart({ data, order, highlight, onSelect }: Props) {
  const { points, range, symbols } = data;
  const slot = (s: string) => Math.max(0, order.indexOf(s));

  return (
    <div>
      <ul className="legend" aria-label="Legend">
        {symbols.map((s) => (
          <li key={s}>
            <button
              type="button"
              className={s === highlight ? "legend-item active" : "legend-item"}
              onClick={() => onSelect?.(s)}
            >
              <span className="swatch line" style={{ background: seriesVar(slot(s)) }} />
              {s}
              <span className="num legend-val">{fmtPct(data.returns[s], 1)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div style={{ height: 380 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="t"
              tickFormatter={(t: number) => fmtTick(t, range)}
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              minTickGap={48}
            />
            <YAxis
              orientation="right"
              tickFormatter={(v: number) => fmtPct(v, 0)}
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <ReferenceLine y={0} stroke="var(--baseline)" />
            <Tooltip
              content={<CompareTooltip range={range} />}
              cursor={{ stroke: "var(--text-muted)", strokeDasharray: "3 3" }}
              isAnimationActive={false}
            />
            {symbols.map((s) => {
              const dim = highlight && s !== highlight;
              return (
                <Line
                  key={s}
                  type="monotone"
                  dataKey={s}
                  stroke={seriesVar(slot(s))}
                  strokeWidth={s === highlight ? 2.5 : 2}
                  strokeOpacity={dim ? 0.45 : 1}
                  dot={false}
                  activeDot={{ r: 4, stroke: "var(--surface-1)", strokeWidth: 2 }}
                  connectNulls
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
