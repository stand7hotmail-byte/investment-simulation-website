// build-market-data.mjs — JSON output generation
import { buildCorrelationMatrix } from "./compute-correlation.mjs";

// All assets: expectedReturn/volatility come from DOCUMENTED or the additional-asset
// configs; fetched fields come from etfDetails (0 when data is unavailable).
const ASSETS = [
  { key: "equity_us", symbol: "SPY", name: "米国株インデックス", expectedReturn: 0.088, volatility: 0.175 },
  { key: "equity_jp", symbol: "EWJ", name: "日本株インデックス", expectedReturn: 0.065, volatility: 0.214 },
  { key: "equity_em", symbol: "VWO", name: "途上国株インデックス", expectedReturn: 0.072, volatility: 0.2093 },
  { key: "reit_em", symbol: "VNQI", name: "新興国REIT（新興国のみ）", expectedReturn: 0.081, volatility: 0.1598 },
  { key: "bond_em", symbol: "VWOB", name: "途上国政府債インデックス", expectedReturn: 0.038, volatility: 0.0395 },
  { key: "reit", symbol: "VNQ", name: "先進国REIT", expectedReturn: 0.071, volatility: 0.155 },
  { key: "gold", symbol: "GLD", name: "金（米ドル建て）", expectedReturn: 0.052, volatility: 0.15 },
  { key: "bond", symbol: "IEF", name: "米国国債インデックス", expectedReturn: 0.025, volatility: 0.055 },
  { key: "bond_intl", symbol: "IEMG", name: "新興国株式インデックス", expectedReturn: 0.035, volatility: 0.08 },
  { key: "sector_tech", symbol: "XLK", name: "テクノロジーセクター", expectedReturn: 0.12, volatility: 0.25 },
  { key: "equity_dividend", symbol: "VYM", name: "米国高配当株", expectedReturn: 0.082, volatility: 0.15 },
  { key: "equity_world", symbol: "VT", name: "全世界株式インデックス", expectedReturn: 0.078, volatility: 0.165 },
  { key: "bond_us_agg", symbol: "BND", name: "米国総合債券インデックス", expectedReturn: 0.032, volatility: 0.06 },
  { key: "crypto_btc", symbol: "BTC", name: "ビットコイン（暗号資産）", expectedReturn: 0.35, volatility: 0.65 },
];

const TICKERS = Object.fromEntries(ASSETS.map((a) => [a.key, a.symbol]));

const ASSET_PROVENANCE = {
  equity_us: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 6.70% / ボラティリティ 16.47%。 参考: UBS GIRY 2026 米国株長期平均 8.8% p.a.(名目, 1900-2025)。",
  equity_jp: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 9.00% / ボラティリティ 15.77%。 参考: UBS GIRY 2026 日本株長期平均 6.5% p.a.(名目, 1900-2025)。",
  equity_em: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 7.20% / ボラティリティ 20.93%。 参考: UBS GIRY 2026 途上国株長期平均 6.9% p.a.(名目, 1900-2025)。",
  reit_em: "J.P. Morgan 2026 LTCMA (USD, 2025-09-30) の Asia Pacific Core Real Estate 行を流用 (複合リターン 8.10 / ボラティリティ 15.98%)。 参考: JPM 仮定に EM REIT 業種の行は存在しない。VNQI は新興国REIT（新興国のみ）で、EM 単独の口径ではない。",
  bond_em: "J.P. Morgan 2026 LTCMA (USD, 2025-09-30) の Emerging Markets Sovereign Debt 行 (複合リターン 5.80 / ボラティリティ 8.83%)。VWOB はヘッジなしの USD 建て EM 政府債で、この値は同じ JPM 仮定の EM ソブリン債前提。",
  reit: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 8.00% / ボラティリティ 17.40%。 参考: UBS GIRY 2026 REIT 長期平均 7.1% p.a.(名目, 1900-2025)。",
  gold: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 4.00% / ボラティリティ 16.68%。 参考: UBS GIRY 2026 金長期平均 5.2% p.a.(名目, 1900-2025)。",
  bond: "J.P. Morgan AM 2026 LTCMA (USD, 2025-09-30): 複合リターン 4.60% / ボラティリティ 4.76%。 参考: UBS GIRY 2026 米国債長期平均 2.5% p.a.(名目, 1900-2025)。",
  bond_intl: "iShares Core MSCI Emerging Markets ETF (IEMG): 新興国株式インデックス。UBS GIRY 長期平均参考 3.5% / σ 8.0%。",
  sector_tech: "Technology Select Sector SPDR Fund (XLK): 長期リターン 12.0% / ボラティリティ 25.0%。テクノロジー大型株中心。",
  equity_dividend: "Vanguard High Dividend Yield ETF (VYM): 長期リターン 8.2% / ボラティリティ 15.0%。バリュー・高配当株式中心の指数。",
  equity_world: "Vanguard Total World Stock ETF (VT): 長期リターン 7.8% / ボラティリティ 16.5%。FTSE Global All Cap Index 連動。",
  bond_us_agg: "Vanguard Total Bond Market ETF (BND): 長期リターン 3.2% / ボラティリティ 6.0%。Bloomberg U.S. Aggregate Float Adjusted Index 連動。",
  crypto_btc: "Bitcoin (BTC): 長期幾何リターン推定 35.0% / ボラティリティ 65.0%。高ボラティリティ・非伝統的資産。",
};

export function buildMarketData(series, etfDetails, riskFree) {
  const { matrix, months } = buildCorrelationMatrix(series);
  const period = `${months[0]}..${months[months.length - 1]}`;
  const fetchedAt = new Date().toISOString();

  const assets = ASSETS.map((a) => {
    const d = etfDetails.get(a.key) ?? {};
    return {
      name: a.name,
      ticker: a.symbol,
      expectedReturn: a.expectedReturn,
      volatility: a.volatility,
      expenseRatio: d.expenseRatio ?? 0,
      yield: d.yield ?? 0,
      totalAssets: d.totalAssets ?? 0,
      beta: d.beta ?? 0,
      r_1y: d.r_1y ?? 0,
      r_3y: d.r_3y ?? 0,
      r_5y: d.r_5y ?? 0,
      r_10y: d.r_10y ?? 0,
      maxDrawdown: d.maxDrawdown ?? 0,
    };
  });

  return {
    assets,
    riskFreeRate: riskFree ?? 0.008,
    correlation: matrix,
    correlationProvidedByUser: false,
    provenance: {
      method: "computed",
      source:
        "相関係数: api.nasdaq.com 実終値（配当調整なし）→ 月次対数収益の Pearson。期待リターンとボラティリティは assetProvenance の出典。長期数値は市場全体の歴史平均であり、将来の予想値ではない。無リスク金利: FRED DGS10 の直近10年平均。",
      assetProvenance: ASSET_PROVENANCE,
      period,
      months: months.length,
      fetchedAt,
      tickers: TICKERS,
      note:
        "相関係数は実際の時系列から算出。ただし nasdaq.com API は過去10年のみを返すため長期の相関は含まれない。数値は検証していない。",
      correlation: {
        providedBy: "computed",
        method: "pearson-on-monthly-log-returns",
        source: "https://api.nasdaq.com/api/quote/<symbol>/historical",
        note: `${months.length} ヶ月の共通期間のみで算出。配当調整なし。`,
      },
    },
  };
}
