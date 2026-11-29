import { MARKET } from "./defaults";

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