import { MARKET } from "./defaults";

export interface ColumnAssetRow {
  ticker: string;
  name: string;
  expectedReturnPct: number;
  volatilityPct: number;
  yieldPct: number;
}

export interface ColumnScatterRow {
  ticker: string;
  name: string;
  returnPct: number;
  riskPct: number;
}

export interface CorrelationData {
  tickers: string[];
  matrix: number[][];
}

export interface HistoricalReturnRow {
  ticker: string;
  name: string;
  r1y: number;
  r3y: number;
  r5y: number;
  r10y: number;
}

export interface SharpeRow {
  ticker: string;
  name: string;
  sharpe: number;
}

export interface RiskContributionRow {
  ticker: string;
  name: string;
  contribPct: number;
}

export interface RadarRow {
  metric: string;
  [ticker: string]: number | string;
}

export interface ColumnAssetRow {
  ticker: string;
  name: string;
  expectedReturnPct: number;
  volatilityPct: number;
  yieldPct: number;
}

/** 小数（0.071等）を%表示（7.1）へ変換 */
function toPct(v: number): number {
  return Math.round(v * 1000) / 10;
}

/**
 * 指定ティッカーの実データ行を要求順で返す。
 * MARKETに存在しないティッカーはスキップする。
 */
export function getColumnAssetRows(tickers: string[]): ColumnAssetRow[] {
  const rows: ColumnAssetRow[] = [];
  for (const ticker of tickers) {
    const asset = MARKET.assets.find((a) => a.ticker === ticker);
    if (!asset) continue;
    rows.push({
      ticker: asset.ticker,
      name: asset.name,
      expectedReturnPct: toPct(asset.expectedReturn),
      volatilityPct: toPct(asset.volatility),
      // yield は market-data.json で既に%単位（例: 3.8058）
      yieldPct: Math.round((asset.yield ?? 0) * 10) / 10,
    });
  }
  return rows;
}

/** 全資産の散布図用データ（期待リターン×リスク） */
export function getScatterRows(): ColumnScatterRow[] {
  return MARKET.assets.map((a) => ({
    ticker: a.ticker,
    name: a.name,
    returnPct: toPct(a.expectedReturn),
    riskPct: toPct(a.volatility),
  }));
}

/** 相関行列とティッカー配列 */
export function getCorrelationData(): CorrelationData {
  const tickers = MARKET.assets.map((a) => a.ticker);
  const matrix = MARKET.correlation.map((row) => [...row]);
  return { tickers, matrix };
}

/** 指定ティッカーの過去1/3/5/10年リターン */
export function getHistoricalReturnRows(tickers: string[]): HistoricalReturnRow[] {
  const rows: HistoricalReturnRow[] = [];
  for (const ticker of tickers) {
    const asset = MARKET.assets.find((a) => a.ticker === ticker);
    if (!asset) continue;
    rows.push({
      ticker: asset.ticker,
      name: asset.name,
      r1y: asset.r_1y ?? 0,
      r3y: asset.r_3y ?? 0,
      r5y: asset.r_5y ?? 0,
      r10y: asset.r_10y ?? 0,
    });
  }
  return rows;
}

/** シャープレシオ (期待リターン - 無リスク金利) / ボラ */
export function getSharpeRows(
  tickers: string[],
  portfolioSharpe?: number,
): SharpeRow[] {
  const rf = MARKET.riskFreeRate;
  const rows: SharpeRow[] = [];
  for (const ticker of tickers) {
    const asset = MARKET.assets.find((a) => a.ticker === ticker);
    if (!asset) continue;
    rows.push({
      ticker: asset.ticker,
      name: asset.name,
      sharpe: (asset.expectedReturn - rf) / asset.volatility,
    });
  }
  if (portfolioSharpe !== undefined) {
    rows.push({ ticker: "MAX", name: "最大シャープ配分", sharpe: portfolioSharpe });
  }
  return rows;
}

/**
 * 均等加重ポートフォリオのリスク寄与度（%）。
 * 寄与度_i = w_i * (Σw)_i / (w' Σ w)、w=1/N。
 * 合計は100%になる。
 */
export function getRiskContributionRows(): RiskContributionRow[] {
  const assets = MARKET.assets;
  const n = assets.length;
  if (n === 0) return [];
  const w = 1 / n;
  const corr = MARKET.correlation;

  // (Σw)_i = w * Σ_j corr_ij * vol_j
  const marginal: number[] = assets.map((a, i) => {
    let sum = 0;
    for (let j = 0; j < n; j++) {
      sum += corr[i][j] * assets[j].volatility;
    }
    return w * sum;
  });

  // ポートフォリオ分散 w' Σ w = w * Σ_i marginal_i
  let variance = 0;
  for (let i = 0; i < n; i++) variance += w * marginal[i];
  const sigma = Math.sqrt(Math.max(variance, 1e-12));

  return assets.map((a, i) => ({
    ticker: a.ticker,
    name: a.name,
    // 寄与度% = w_i*(Σw)_i / σ² * 100（合計100%）
    contribPct: (w * marginal[i]) / (sigma * sigma) * 100,
  }));
}

/** レーダー用: 指標×資産の正規化値（0-100スケール） */
export function getRadarRows(tickers: string[]): RadarRow[] {
  const selected = tickers
    .map((t) => MARKET.assets.find((a) => a.ticker === t))
    .filter((a): a is (typeof MARKET.assets)[number] => Boolean(a));
  if (selected.length === 0) return [];

  const rets = selected.map((a) => a.expectedReturn);
  const vols = selected.map((a) => a.volatility);
  const ylds = selected.map((a) => a.yield ?? 0);

  const norm = (v: number, arr: number[]) => {
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    if (max === min) return 50;
    return Math.round(((v - min) / (max - min)) * 100);
  };

  const build = (metric: string, arr: number[]): RadarRow => {
    const row: RadarRow = { metric };
    selected.forEach((a, i) => {
      row[a.ticker] = norm(arr[i], arr);
    });
    return row;
  };

  return [build("期待リターン", rets), build("リスク", vols), build("配当利回り", ylds)];
}