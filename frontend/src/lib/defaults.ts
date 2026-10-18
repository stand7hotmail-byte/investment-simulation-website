import raw from "./market-data.json";
import type { Asset } from "./types";

export const PALETTE = [
  "#2563eb",
  "#059669",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#65a30d",
  "#ea580c",
  "#0d9488",
];

interface MarketData {
  assets: {
    name: string;
    ticker: string;
    expectedReturn: number;
    volatility: number;
    expenseRatio?: number;
    yield?: number;
    totalAssets?: number;
  }[];
  correlation: number[][];
  riskFreeRate: number;
  period: string;
  provenance: {
    method: "computed" | "documented" | "documented-partial";
    source: string;
    period: string;
    months: number | null;
    fetchedAt: string;
    tickers: Record<string, string>;
    note: string;
    assetProvenance: Record<string, string>;
    correlation: {
      providedBy: "user" | "computed";
      method: string;
      source: string;
      note: string;
    };
  };
}

export const MARKET = raw as unknown as MarketData;

/** Asset keys in the same order as MARKET.assets (used to look up per-asset provenance). */
export const MARKET_TICKER_KEYS = Object.keys(
  MARKET.provenance.tickers
) as Array<keyof typeof MARKET.provenance.tickers>;

/** Default weight split applied whatever asset universe data file provides. */
const DEFAULT_WEIGHTS: number[] = [20, 15, 10, 10, 10, 10, 10, 5, 5, 5];

export const DEFAULT_ASSETS: Asset[] = MARKET.assets.map((a, i) => ({
  name: a.name,
  weight: DEFAULT_WEIGHTS[i] ?? 10,
  expectedReturn: a.expectedReturn,
  volatility: a.volatility,
  expenseRatio: a.expenseRatio ?? 0,
  yield: a.yield ?? 0,
  totalAssets: a.totalAssets ?? 0,
}));

export const DEFAULT_RISK_FREE_RATE = MARKET.riskFreeRate;

export function makeCorrelation(n: number): number[][] {
  const known = MARKET.correlation;
  if (known.length === n) return known.map((row) => [...row]);
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0.3))
  );
}

export function buildPayload(
  assets: Asset[],
  riskFreeRate = DEFAULT_RISK_FREE_RATE
) {
  return {
    assets: assets.map((a) => ({
      name: a.name,
      weight: a.weight,
      expected_return: a.expectedReturn,
      volatility: a.volatility,
    })),
    correlations: makeCorrelation(assets.length),
    riskFreeRate,
    scatterPoints: 300,
    frontierPoints: 25,
  };
}
