import { describe, test, expect } from "vitest";
import rawData from "../src/lib/market-data.json";
import { DEFAULT_ASSETS, PALETTE } from "../src/lib/defaults";

describe("Market Data & Defaults Integrity", () => {
  test("assets count should be 14", () => {
    expect(rawData.assets.length).toBe(14);
  });

  test("IEMG is named 新興国株式インデックス", () => {
    const iemg = rawData.assets.find((a) => a.ticker === "IEMG");
    expect(iemg).toBeDefined();
    expect(iemg?.name).toBe("新興国株式インデックス");
  });

  test("new assets (VYM, VT, BND, BTC) are present", () => {
    const tickers = rawData.assets.map((a) => a.ticker);
    expect(tickers).toContain("VYM");
    expect(tickers).toContain("VT");
    expect(tickers).toContain("BND");
    expect(tickers).toContain("BTC");
  });

  test("correlation matrix is 14x14, symmetric, and diagonals are 1", () => {
    const matrix = rawData.correlation;
    expect(matrix.length).toBe(14);
    for (let i = 0; i < 14; i++) {
      expect(matrix[i].length).toBe(14);
      expect(matrix[i][i]).toBe(1);
      for (let j = 0; j < 14; j++) {
        expect(matrix[i][j]).toBeCloseTo(matrix[j][i], 5);
        expect(matrix[i][j]).toBeGreaterThanOrEqual(-1);
        expect(matrix[i][j]).toBeLessThanOrEqual(1);
      }
    }
  });

  test("DEFAULT_ASSETS has 14 items and weights sum to 100", () => {
    expect(DEFAULT_ASSETS.length).toBe(14);
    const sum = DEFAULT_ASSETS.reduce((acc, a) => acc + a.weight, 0);
    expect(sum).toBe(100);
  });

  test("PALETTE has at least 14 distinct colors", () => {
    expect(PALETTE.length).toBeGreaterThanOrEqual(14);
    expect(new Set(PALETTE).size).toBeGreaterThanOrEqual(14);
  });
});
