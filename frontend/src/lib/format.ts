import type { RangeId } from "./api";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const fmtPrice = (n: number | null | undefined) => (n == null ? "—" : usd.format(n));
export const fmtCompact = (n: number | null | undefined) => (n == null ? "—" : compact.format(n));

export function fmtPct(n: number | null | undefined, digits = 2) {
  if (n == null) return "—";
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${sign}${Math.abs(n).toFixed(digits)}%`;
}

export function fmtSigned(n: number | null | undefined) {
  if (n == null) return "—";
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${sign}${Math.abs(n).toFixed(2)}`;
}

/** Short axis-tick label appropriate for the range. */
export function fmtTick(t: number, range: RangeId) {
  const d = new Date(t);
  if (range === "5d") return d.toLocaleDateString("en-US", { weekday: "short" });
  if (range === "max") return String(d.getFullYear());
  if (range === "5y") return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Full label for tooltips and tables. */
export function fmtDate(t: number, range: RangeId) {
  const d = new Date(t);
  if (range === "5d")
    return d.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  if (range === "max") return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
