import { describe, test, expect } from "vitest";
import {
  getColumnAssetRows,
  getScatterRows,
  getCorrelationData,
  getHistoricalReturnRows,
  getSharpeRows,
  getRiskContributionRows,
  getRadarRows,
} from "../src/lib/column-chart-data";
import { MARKET } from "../src/lib/defaults";

describe("getColumnAssetRows", () => {
  test("returns rows for requested tickers with percent-converted values", () => {
    const rows = getColumnAssetRows(["VNQ", "SPY"]);

    expect(rows).toHaveLength(2);

    const vnq = rows.find((r) => r.ticker === "VNQ")!;
    const spy = rows.find((r) => r.ticker === "SPY")!;

    // VNQ: expectedReturn 0.071 -> 7.1, volatility 0.155 -> 15.5, yield 3.8058 -> 3.8
    expect(vnq.expectedReturnPct).toBe(7.1);
    expect(vnq.volatilityPct).toBe(15.5);
    expect(vnq.yieldPct).toBe(3.8);

    // SPY: expectedReturn 0.088 -> 8.8
    expect(spy.expectedReturnPct).toBe(8.8);
  });

  test("skips tickers that do not exist in MARKET", () => {
    const rows = getColumnAssetRows(["VNQ", "NOT_A_TICKER"]);
    expect(rows).toHaveLength(1);
    expect(rows[0].ticker).toBe("VNQ");
  });

  test("preserves requested order", () => {
    const rows = getColumnAssetRows(["SPY", "VNQ"]);
    expect(rows.map((r) => r.ticker)).toEqual(["SPY", "VNQ"]);
  });

  test("values match MARKET source data", () => {
    const rows = getColumnAssetRows(["GLD"]);
    const gld = MARKET.assets.find((a) => a.ticker === "GLD")!;
    const row = rows[0];
    expect(row.expectedReturnPct).toBe(Math.round(gld.expectedReturn * 1000) / 10);
    expect(row.volatilityPct).toBe(Math.round(gld.volatility * 1000) / 10);
  });
});

describe("getScatterRows", () => {
  test("returns one row per asset with risk and return in percent", () => {
    const rows = getScatterRows();
    expect(rows).toHaveLength(MARKET.assets.length);
    const spy = rows.find((r) => r.ticker === "SPY")!;
    expect(spy.riskPct).toBe(17.5);
    expect(spy.returnPct).toBe(8.8);
  });
});

describe("getCorrelationData", () => {
  test("returns tickers and a square matrix matching asset count", () => {
    const { tickers, matrix } = getCorrelationData();
    expect(tickers).toHaveLength(MARKET.assets.length);
    expect(matrix).toHaveLength(MARKET.assets.length);
    expect(matrix[0]).toHaveLength(MARKET.assets.length);
    // diagonal is 1
    expect(matrix[0][0]).toBe(1);
  });
});

describe("getHistoricalReturnRows", () => {
  test("returns r1y/r3y/r5y/r10y for requested tickers", () => {
    const rows = getHistoricalReturnRows(["VT", "SPY"]);
    expect(rows).toHaveLength(2);
    const vt = rows.find((r) => r.ticker === "VT")!;
    expect(vt.r1y).toBe(18.2);
    expect(vt.r10y).toBe(10.1);
  });

  test("skips unknown tickers", () => {
    const rows = getHistoricalReturnRows(["VT", "NOPE"]);
    expect(rows).toHaveLength(1);
  });
});

describe("getSharpeRows", () => {
  test("computes (return - riskFree) / volatility", () => {
    const rows = getSharpeRows(["SPY"]);
    const rf = MARKET.riskFreeRate;
    const spy = MARKET.assets.find((a) => a.ticker === "SPY")!;
    const expected = (spy.expectedReturn - rf) / spy.volatility;
    expect(rows[0].sharpe).toBeCloseTo(expected, 5);
  });
});

describe("getRiskContributionRows", () => {
  test("equal-weight risk contributions sum to ~100%", () => {
    const rows = getRiskContributionRows();
    const total = rows.reduce((s, r) => s + r.contribPct, 0);
    expect(total).toBeCloseTo(100, 1);
    expect(rows).toHaveLength(MARKET.assets.length);
  });
});

describe("getRadarRows", () => {
  test("returns metrics with a value per requested asset", () => {
    const rows = getRadarRows(["VNQ", "SPY", "IEF"]);
    // metrics: return, risk, yield (3)
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row).toHaveProperty("metric");
      expect(row).toHaveProperty("VNQ");
      expect(row).toHaveProperty("SPY");
      expect(row).toHaveProperty("IEF");
    }
  });
});