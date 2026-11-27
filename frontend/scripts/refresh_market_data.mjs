import { fetchDaily, fetchETFData, fetchRiskFree } from "./market-data/fetch-market-data.mjs";
import { buildMarketData } from "./market-data/build-market-data.mjs";
import { validateMarketData } from "./market-data/validate.mjs";

export async function main() {
  //統合: fetch -> compute -> build -> validate -> write
  const data = await buildMarketData();
  const v = validateMarketData(data);
  if (!v.valid) console.error(v.errors);
}
