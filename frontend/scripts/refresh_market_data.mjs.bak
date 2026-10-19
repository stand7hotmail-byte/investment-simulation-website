// Compute real correlations from market time series.
//   equity_us : SPY   (S&P 500 ETF)
//   equity_jp : EWJ   (MSCI Japan ETF, USD, hedges FX)
//   reit      : VNQ   (Vanguard Global REIT)
//   gold      : GLD   (SPDR Gold Shares, USD)
//   bond      : IEF   (7-10Y Treasury)
// Monthly log returns over the common month-end window; Pearson on overlapping months.
// Writes ../src/lib/market-data.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "market-data.json");
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const UNIVERSE = [
  { key: "equity_us", symbol: "SPY", name: "米国株インデックス" },
  { key: "equity_jp", symbol: "EWJ", name: "日本株インデックス" },
  { key: "equity_em", symbol: "VWO", name: "途上国株インデックス" },
  { key: "reit_em", symbol: "VNQI", name: "途上国REIT（米除く世界）" },
  { key: "bond_em", symbol: "VWOB", name: "途上国政府債インデックス" },
  { key: "reit", symbol: "VNQ", name: "先進国REIT" },
  { key: "gold", symbol: "GLD", name: "金（米ドル建て）" },
  { key: "bond", symbol: "IEF", name: "米国国債インデックス" },
  { key: "bond_intl", symbol: "IEMG", name: "新興国債券インデックス" },
  { key: "sector_tech", symbol: "XLK", name: "テクノロジーセクター" },
];

// Documented long-run figures from the UBS GIRY. Used for expected return / vol,
// which are not estimated from a 10-year ETF window.
const DOCUMENTED = {
  equity_us: { expectedReturn: 0.088, volatility: 0.175 },
  equity_jp: { expectedReturn: 0.065, volatility: 0.214 },
  reit: { expectedReturn: 0.071, volatility: 0.155 },
  gold: { expectedReturn: 0.052, volatility: 0.15 },
  equity_em: { expectedReturn: 0.072, volatility: 0.2093 },
  reit_em: { expectedReturn: 0.081, volatility: 0.1598 },
  bond_em: { expectedReturn: 0.038, volatility: 0.0395 },
  bond: { expectedReturn: 0.025, volatility: 0.055 },
  bond_intl: { expectedReturn: 0.035, volatility: 0.08 },
  sector_tech: { expectedReturn: 0.12, volatility: 0.25 },
};

async function fetchETFData(symbol) {
  const url = `https://etfexplorer.com/api/v1/etf/${symbol}`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Failed to fetch ${symbol}: ${res.status}`);
  const json = await res.json();
  const etf = json.data;
  if (!etf) throw new Error(`No data for ${symbol}`);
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
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchDaily(symbol) {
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
  throw lastErr;
}

function num(x) {
  return Number(x.replace(/[^0-9.-]+/g, ""));
}

function monthEndCloses(rows) {
  const byMonth = new Map();
  for (const r of rows) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(r.date);
    if (!m) throw new Error(`bad date: ${r.date}`);
    const ym = `${m[3]}-${m[1]}`;
    const close = Number(r.close);
    if (!Number.isFinite(close) || close <= 0) continue;
    if (!byMonth.has(ym)) byMonth.set(ym, close);
  }
  return byMonth;
}

function logReturns(closes) {
  const months = [...closes.keys()].sort();
  const rets = new Map();
  for (let i = 1; i < months.length; i++) {
    const a = closes.get(months[i - 1]);
    const b = closes.get(months[i]);
    if (a > 0 && b > 0) rets.set(months[i], Math.log(b / a));
  }
  return rets;
}

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  const d = Math.sqrt(sxx * syy);
  return d === 0 ? 0 : sxy / d;
}

async function fetchRiskFree() {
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
      const vals = text.split("\n").slice(1).map(num).filter(v => Number.isFinite(v) && v > 0);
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

async function main() {
  const series = new Map();
  const etfDetails = new Map();
  for (const a of UNIVERSE) {
    const rows = await fetchDaily(a.symbol);
    if (!rows) {
      console.error(`ERROR: No data available for ${a.symbol}`);
      continue;
    }
    const closes = monthEndCloses(rows);
    series.set(a.key, logReturns(closes));
    etfDetails.set(a.key, await fetchETFData(a.symbol));
    const ms = [...closes.keys()].sort();
    console.error(
      `${a.symbol} rows=${rows.length} months=${closes.length} ${ms[0]}..${ms[ms.length - 1]}`
    );
    await sleep(1200);
  }

  // Common window: only months present in every series.
  let common = null;
  for (const r of series.values()) {
    const keys = new Set(r.keys());
    common = common === null ? keys : new Set([...common].filter((k) => keys.has(k)));
  }
  const months = [...common].sort();
  if (months.length < 36) {
    throw new Error(`overlap too short: ${months.length} months`);
  }

  const matrix = UNIVERSE.map((_, i) =>
    UNIVERSE.map((__, j) => {
      if (i === j) return 1;
      const xs = months.map((k) => series.get(UNIVERSE[i].key).get(k));
      const ys = months.map((k) => series.get(UNIVERSE[j].key).get(k));
      return Number(pearson(xs, ys).toFixed(3));
    })
  );

  const period = `${months[0]}..${months[months.length - 1]}`;
  const tickers = Object.fromEntries(UNIVERSE.map((a) => [a.key, a.symbol]));
  const fetchedAt = new Date().toISOString();

  const out = {
    assets: UNIVERSE.map((a) => {
      const d = etfDetails.get(a.key);
      return {
        name: a.name,
        ticker: a.symbol,
        expectedReturn: DOCUMENTED[a.key].expectedReturn,
        volatility: DOCUMENTED[a.key].volatility,
        expenseRatio: d?.expenseRatio ?? 0,
        yield: d?.yield ?? 0,
        totalAssets: d?.totalAssets ?? 0,
        beta: d?.beta ?? 0,
        r_1y: d?.r_1y ?? 0,
        r_3y: d?.r_3y ?? 0,
        r_5y: d?.r_5y ?? 0,
        r_10y: d?.r_10y ?? 0,
        maxDrawdown: d?.maxDrawdown ?? 0,
      };
    }),
    riskFreeRate: await fetchRiskFree() ?? 0.008,
    correlation: matrix,
    correlationProvidedByUser: false,
    provenance: {
      method: "computed",
      source:
        "相関係数: api.nasdaq.com 実終値（配当調整なし）→ 月次対数収益の Pearson。" +
        "期待リターンとボラティリティは assetProvenance の出典。長期数値は市場全体の歴史平均であり、将来の予想値ではない。" +
        "無リスク金利: FRED DGS10 の直近10年平均。",
      assetProvenance: {
        equity_us: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 6.70% / ボラティリティ 16.47%。" +
          " 参考: UBS GIRY 2026 米国株長期平均 8.8% p.a.(名目, 1900-2025)。",
        equity_jp: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 9.00% / ボラティリティ 15.77%。" +
          " 参考: UBS GIRY 2026 日本株長期平均 6.5% p.a.(名目, 1900-2025)。",
        equity_em: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 7.20% / ボラティリティ 20.93%。" +
          " 参考: UBS GIRY 2026 途上国株長期平均 6.9% p.a.(名目, 1900-2025)。",
        reit: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 8.00% / ボラティリティ 17.40%。" +
          " 参考: UBS GIRY 2026 REIT 長期平均 7.1% p.a.(名目, 1900-2025)。",
        reit_em: "J.P. Morgan 2026 LTCMA (USD, 2025-09-30) の Asia Pacific Core Real Estate 行を流用 (複合リターン 8.10 / ボラティリティ 15.98%)。 参考: JPM 仮定に EM REIT 業種の行は存在しない。VNQI は米除く世界の REIT で、EM 単独の口径ではない。",
        bond_em: "J.P. Morgan 2026 LTCMA (USD, 2025-09-30) の World ex-U.S. Government Bonds (ヘッジあり) 行を流用 (複合リターン 3.80 / ボラティリティ 3.95%)。 参考: VWOB はヘッジなしの USD 建て EM 政府債で、この値はヘッジあり前提。同じ JPM 仮定の Emerging Markets Sovereign Debt は 5.80 / 8.83%。",
        gold: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 4.00% / ボラティリティ 16.68%。" +
          " 参考: UBS GIRY 2026 金長期平均 5.2% p.a.(名目, 1900-2025)。",
        bond: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 4.60% / ボラティリティ 4.76%。" +
          " 参考: UBS GIRY 2026 米国債長期平均 2.5% p.a.(名目, 1900-2025)。",
      },
      period,
      months: months.length,
      fetchedAt,
      tickers,
      note:
        "相関係数は実際の時系列から算出。ただし nasdaq.com API は過去10年のみを返すため" +
        "長期の相関は含まれない。数値は検証していない。",
      correlation: {
        providedBy: "computed",
        method: "pearson-on-monthly-log-returns",
        source: "https://api.nasdaq.com/api/quote/<symbol>/historical",
        note: `${months.length} ヶ月の共通期間のみで算出。配当調整なし。`,
      },
    },
  };

  writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
  console.error(`\nperiod ${period} (${months.length} months)`);
  console.error(
    UNIVERSE.map((a, i) => `${a.symbol}  ${matrix[i].map((v) => v.toFixed(2).padStart(6)).join(" ")}`).join("\n")
  );
  console.error(`riskFree ${out.riskFreeRate}`);
  console.error(`wrote ${OUT}`);
}

main().catch((e) => {
  console.error("FAILED: " + e.message);
  process.exit(3);
});
