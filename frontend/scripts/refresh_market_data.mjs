// refresh_market_data.mjs — entry point (fetch -> compute -> build -> validate -> write)
import { fetchDaily, fetchETFData, fetchRiskFree, sleep } from "./market-data/fetch-market-data.mjs";
import { monthEndCloses, logReturns, commonMonths } from "./market-data/compute-correlation.mjs";
import { buildMarketData } from "./market-data/build-market-data.mjs";
import { validateMarketData } from "./market-data/validate.mjs";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "market-data.json");

const ASSETS = [
  { key: "equity_us", symbol: "SPY" },
  { key: "equity_jp", symbol: "EWJ" },
  { key: "equity_em", symbol: "VWO" },
  { key: "reit_em", symbol: "VNQI" },
  { key: "bond_em", symbol: "VWOB" },
  { key: "reit", symbol: "VNQ" },
  { key: "gold", symbol: "GLD" },
  { key: "bond", symbol: "IEF" },
  { key: "bond_intl", symbol: "IEMG" },
  { key: "sector_tech", symbol: "XLK" },
  { key: "equity_dividend", symbol: "VYM" },
  { key: "equity_world", symbol: "VT" },
  { key: "bond_us_agg", symbol: "BND" },
  { key: "crypto_btc", symbol: "BTC" },
];

export async function main() {
  const series = new Map();
  const etfDetails = new Map();

  for (const a of ASSETS) {
    const rows = await fetchDaily(a.symbol);
    if (!rows) {
      console.error(`ERROR: No data available for ${a.symbol}`);
      continue;
    }
    const closes = monthEndCloses(rows);
    series.set(a.key, logReturns(closes));
    etfDetails.set(a.key, await fetchETFData(a.symbol));
    console.error(`${a.symbol} rows=${rows.length} months=${closes.size}`);
    await sleep(1200);
  }

  // Fallback: if no data was fetched, or common window < 36 months, use existing market-data.json
  let common = commonMonths(series);
  if (series.size === 0 || common.length < 36) {
    console.error("No usable data (series empty or overlap too short); using existing market-data.json as fallback.");
    const raw = readFileSync(OUT, "utf8");
    const existing = JSON.parse(raw);
    existing.fetchedAt = new Date().toISOString();
    writeFileSync(OUT, JSON.stringify(existing, null, 2) + "\n");
    console.error(`wrote ${OUT} (fallback)`);
    return;
  }

  const riskFree = await fetchRiskFree();
  const data = buildMarketData(series, etfDetails, riskFree);
  const v = validateMarketData(data);
  if (!v.valid) {
    console.error(v.errors);
    throw new Error("Invalid market data: " + v.errors.join("; "));
  }
  writeFileSync(OUT, JSON.stringify(data, null, 2) + "\n");
  console.error(`wrote ${OUT}`);
}

main().catch((e) => {
  console.error("FAILED: " + e.message);
  process.exit(1);
});