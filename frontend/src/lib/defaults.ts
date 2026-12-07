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
  "#4f46e5",
  "#ca8a04",
  "#9333ea",
  "#e11d48",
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
    beta?: number;
    r_1y?: number;
    r_3y?: number;
    r_5y?: number;
    r_10y?: number;
    maxDrawdown?: number;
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
const DEFAULT_WEIGHTS: number[] = [15, 10, 5, 5, 5, 10, 15, 0, 10, 10, 0, 5, 5, 5];

export const DEFAULT_ASSETS: Asset[] = MARKET.assets.map((a, i) => ({
  name: a.name,
  weight: DEFAULT_WEIGHTS[i] ?? 10,
  expectedReturn: a.expectedReturn,
  volatility: a.volatility,
}));

export const DEFAULT_RISK_FREE_RATE = MARKET.riskFreeRate;

export const DEFAULT_STRATEGIES = [
  {
    id: "risk_parity",
    name: "リスクパリティ (Risk Parity)",
    description: "各資産のボラティリティ逆数比でリスク寄与度を均等化するアプローチ。",
  },
  {
    id: "hrp",
    name: "階層的リスクパリティ (HRP)",
    description: "相関クラスタリングにより逆行列を使わず堅牢にリスク分散する現代クオンツ手法。",
  },
  {
    id: "mdp",
    name: "最大分散化ポートフォリオ (MDP)",
    description: "資産間の相関の低さを活かし分散効果（Diversification Ratio）を極大化する。",
  },
  {
    id: "gmv",
    name: "最小分散ポートフォリオ (GMV)",
    description: "ポートフォリオ全体の価格変動（リスク）を最小化するフロンティアの最左端点。",
  },
  {
    id: "msr",
    name: "最大シャープレシオ (MSR)",
    description: "リスク単位あたりのリターン効率を極大化する接線ポートフォリオ。",
  },
  {
    id: "equal_weight",
    name: "均等加重 (1/N)",
    description: "全資産に均等配分。推計誤差やモデルの過学習を完全に排除するベンチマーク。",
  },
];

export function makeCorrelation(n: number): number[][] {
  const known = MARKET.correlation;
  if (known.length === n) return known.map((row) => [...row]);
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0.3))
  );
}

/**
 * アセット数の変更に応じて相関行列をリサイズする。
 * 古い行列から一致する要素をコピーし、不足分は対角1・他0で埋める。
 */
export function resizeCorrelation(
  assets: Asset[],
  oldCorrelations: number[][]
): number[][] {
  const n = assets.length;
  const matrix: number[][] = [];
  for (let i = 0; i < n; i++) {
    matrix[i] = [];
    for (let j = 0; j < n; j++) {
      matrix[i][j] = i === j ? 1 : 0;
    }
  }

  // 古い行列からコピー可能な要素のみをコピー（切り捨て）
  const oldN = oldCorrelations?.length ?? 0;
  for (let i = 0; i < n && i < oldN; i++) {
    const row = oldCorrelations[i];
    if (!row) continue;
    const oldM = row.length;
    for (let j = 0; j < n && j < oldM; j++) {
      const v = row[j];
      if (typeof v === "number" && Number.isFinite(v)) {
        matrix[i][j] = v;
      }
    }
  }

  return matrix;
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

export function normalizeStrategyWeights(weights: number[]): number[] {
  if (weights.length === 0) return [];
  const sum = weights.reduce((acc, w) => acc + w, 0);
  if (sum <= 0) return weights.map(() => 0);
  const factor = sum <= 1.05 ? 100 / sum : 1;
  // 小数第1位に丸め、丸め誤差は最大の重みで吸収して合計をちょうど100%にする
  const rounded = weights.map((w) => Math.round(w * factor * 10) / 10);
  const diff = Math.round((100 - rounded.reduce((a, b) => a + b, 0)) * 10) / 10;
  if (diff !== 0) {
    let maxIdx = 0;
    rounded.forEach((w, i) => {
      if (w > rounded[maxIdx]) maxIdx = i;
    });
    rounded[maxIdx] = Math.round((rounded[maxIdx] + diff) * 10) / 10;
  }
  return rounded;
}
