export const RANGES = [
  { id: "5d", label: "5D" },
  { id: "1mo", label: "1M" },
  { id: "3mo", label: "3M" },
  { id: "6mo", label: "6M" },
  { id: "ytd", label: "YTD" },
  { id: "1y", label: "1Y" },
  { id: "5y", label: "5Y" },
  { id: "max", label: "MAX" },
] as const;

export type RangeId = (typeof RANGES)[number]["id"];

export interface Sector {
  id: string;
  name: string;
  etf: string;
  tickers: { symbol: string; name: string }[];
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  high52: number;
  low52: number;
  asOf: number;
  spark: (number | null)[];
}

export interface PricePoint {
  t: number;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number;
  volume: number;
}

export interface History {
  symbol: string;
  name: string;
  range: RangeId;
  interval: string;
  points: PricePoint[];
  summary: {
    first: number;
    last: number;
    change: number | null;
    changePct: number | null;
    high: number | null;
    low: number | null;
  };
}

/** Each point: { t, [symbol]: % change from range start } */
export interface Performance {
  range: RangeId;
  symbols: string[];
  points: ({ t: number } & Record<string, number | null>)[];
  returns: Record<string, number | null>;
}

export interface Overview extends Performance {
  sectors: { id: string; name: string; etf: string; return: number | null }[];
}

export async function getJSON<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(path, { signal });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      detail = (await res.json()).detail ?? detail;
    } catch {}
    throw new Error(typeof detail === "string" ? detail : `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  sectors: () => "/api/sectors",
  quotes: (sector: string) => `/api/sectors/${sector}/quotes`,
  performance: (sector: string, range: RangeId) => `/api/sectors/${sector}/performance?range=${range}`,
  overview: (range: RangeId) => `/api/overview?range=${range}`,
  history: (symbol: string, range: RangeId) =>
    `/api/history/${encodeURIComponent(symbol)}?range=${range}`,
};
