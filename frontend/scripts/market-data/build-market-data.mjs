// build-market-data.mjs — JSON output generation
import { buildCorrelationMatrix } from "./compute-correlation.mjs";
export function buildMarketData(series, etfDetails, riskFree) {
  const corr = buildCorrelationMatrix(series);
  // merge DOCUMENTED + fetched details -> assets array
  return { assets: [], correlationMatrix: corr, source: "api.nasdaq.com", updated: new Date().toISOString() };
}
