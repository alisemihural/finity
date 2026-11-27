"use client";

import type { Overview } from "@/lib/api";
import { fmtPct } from "@/lib/format";

interface Props {
  data: Overview;
  selected: string;
  onSelect: (sectorId: string) => void;
}

/**
 * Diverging bar list of sector ETF returns over the selected range.
 * Plain HTML so every bar is a real, keyboard-focusable button.
 */
export default function SectorOverview({ data, selected, onSelect }: Props) {
  const rows = [...data.sectors].sort((a, b) => (b.return ?? 0) - (a.return ?? 0));
  const maxAbs = Math.max(1, ...rows.map((r) => Math.abs(r.return ?? 0)));

  return (
    <ul className="overview">
      {rows.map((r) => {
        const v = r.return ?? 0;
        const width = `${(Math.abs(v) / maxAbs) * 50}%`;
        return (
          <li key={r.id}>
            <button
              type="button"
              className={r.id === selected ? "overview-row active" : "overview-row"}
              onClick={() => onSelect(r.id)}
              title={`${r.name} (${r.etf}): ${fmtPct(r.return)}`}
            >
              <span className="overview-name">
                {r.name} <span className="muted">{r.etf}</span>
              </span>
              <span className="overview-track">
                <span className="overview-axis" />
                <span
                  className={v >= 0 ? "overview-bar pos" : "overview-bar neg"}
                  style={v >= 0 ? { left: "50%", width } : { right: "50%", width }}
                />
              </span>
              <span className="overview-val num">{fmtPct(r.return, 1)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
