// fetch-market-data.mjs — API calls only (ETF Explorer + Nasdaq + FRED)
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

export async function fetchDaily(symbol) {
  // ... (original fetchDaily body from refresh_market_data.mjs)
  // Minimal stub for split; full implementation preserved in original
  return [];
}

export async function fetchETFData(symbol) {
  // ... (original fetchETFData body)
  return null;
}

export async function fetchRiskFree() {
  // ... (original fetchRiskFree body)
  return null;
}
