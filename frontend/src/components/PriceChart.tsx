"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { History, RangeId } from "@/lib/api";
import { fmtCompact, fmtDate, fmtPrice, fmtTick } from "@/lib/format";

const axisTick = { fill: "var(--text-muted)", fontSize: 12 };

interface TipProps {
  active?: boolean;
  payload?: { payload: History["points"][number] }[];
  range: RangeId;
}

function PriceTooltip({ active, payload, range }: TipProps) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="tooltip">
      <div className="tooltip-title">{fmtDate(p.t, range)}</div>
      <div className="tooltip-hero">{fmtPrice(p.close)}</div>
      <dl className="tooltip-grid">
        <dt>Open</dt><dd>{fmtPrice(p.open)}</dd>
        <dt>High</dt><dd>{fmtPrice(p.high)}</dd>
        <dt>Low</dt><dd>{fmtPrice(p.low)}</dd>
        <dt>Volume</dt><dd>{fmtCompact(p.volume)}</dd>
      </dl>
    </div>
  );
}

export default function PriceChart({ data }: { data: History }) {
  const { points, range } = data;
  const closes = points.map((p) => p.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const pad = (max - min) * 0.08 || max * 0.02;
  const syncId = `price-${data.symbol}`;

  return (
    <div className="price-chart">
      <div style={{ height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} syncId={syncId} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis dataKey="t" hide />
            <YAxis
              orientation="right"
              domain={[Math.max(0, min - pad), max + pad]}
              tickFormatter={(v: number) => (v >= 1000 ? fmtCompact(v) : v.toFixed(v < 10 ? 2 : 0))}
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              content={<PriceTooltip range={range} />}
              cursor={{ stroke: "var(--text-muted)", strokeDasharray: "3 3" }}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="close"
              stroke="var(--series-1)"
              strokeWidth={2}
              fill="url(#priceFill)"
              dot={false}
              activeDot={{ r: 5, stroke: "var(--surface-1)", strokeWidth: 2, fill: "var(--series-1)" }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div style={{ height: 88 }} aria-label="Volume">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} syncId={syncId} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <XAxis
              dataKey="t"
              tickFormatter={(t: number) => fmtTick(t, range)}
              tick={axisTick}
              axisLine={{ stroke: "var(--baseline)" }}
              tickLine={false}
              minTickGap={48}
            />
            <YAxis
              orientation="right"
              tickFormatter={(v: number) => fmtCompact(v)}
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              width={56}
              tickCount={2}
            />
            <Tooltip content={() => null} cursor={{ fill: "var(--hover-wash)" }} />
            <Bar dataKey="volume" fill="var(--volume)" radius={[2, 2, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
