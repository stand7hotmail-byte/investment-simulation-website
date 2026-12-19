// fetch-market-data.mjs — API calls only (ETF Explorer + Nasdaq + FRED)
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function fetchDaily(symbol) {
  const url =
    `https://api.nasdaq.com/api/quote/${symbol}/historical` +
    `?assetclass=etf&fromdate=2005-01-01&todate=2026-12-31&limit=9999&offset=0`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 45000);
    try {
      const r = await fetch(url, {
        headers: {
          "User-Agent": UA,
          Accept: "application/json, text/plain, */*",
          Referer: `https://www.nasdaq.com/market-activity/etf/${symbol}/historical`,
          Origin: "https://www.nasdaq.com",
        },
        signal: ac.signal,
      });
      if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
      const j = JSON.parse(await r.text());
      const rows = j?.data?.tradesTable?.rows;
      if (!Array.isArray(rows) || rows.length < 200) {
        throw new Error(`only ${rows?.length ?? 0} obs`);
      }
      return rows;
    } catch (e) {
      if (attempt === 5) return null;
      await sleep(2500 * attempt);
      lastErr = e;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

export async function fetchETFData(symbol) {
  try {
    const url = `https://etfexplorer.com/api/v1/etf/${symbol}`;
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return null;
    const json = await res.json();
    const etf = json.data;
    if (!etf) return null;
    return {
      expenseRatio: etf.expense_ratio ?? 0,
      yield: etf.performance?.yield_ttm ?? 0,
      totalAssets: etf.aum ?? 0,
      beta: etf.beta ?? 0,
      r_1y: etf.performance?.r_1y ?? 0,
      r_3y: etf.performance?.r_3y ?? 0,
      r_5y: etf.performance?.r_5y ?? 0,
      r_10y: etf.performance?.r_10y ?? 0,
      maxDrawdown: etf.performance?.max_drawdown ?? 0,
    };
  } catch {
    return null;
  }
}

export async function fetchRiskFree() {
  // 10-year constant maturity Treasury, same window. No API key needed.
  const url = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS10&cosd=2016-01-01";
  for (let attempt = 1; attempt <= 3; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 30000);
    try {
      const r = await fetch(url, {
        headers: { "User-Agent": UA },
        signal: ac.signal,
      });
      if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
      const text = await r.text();
      const vals = text
        .split("\n")
        .slice(1)
        .map((v) => Number(v.replace(/[^0-9.-]+/g, "")))
        .filter((v) => Number.isFinite(v) && v > 0);
      if (vals.length < 200) throw new Error(`only ${vals.length} obs`);
      return vals.reduce((a, b) => a + b, 0) / vals.length / 100;
    } catch (e) {
      if (attempt === 3) return null;
      await sleep(2500 * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}