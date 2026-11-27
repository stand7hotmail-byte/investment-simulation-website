import { describe, test, expect } from "vitest";
import { validateMarketData } from "../scripts/market-data/validate.mjs";

describe("Market Data Validation", () => {
  test("valid structure", () => {
    const assets = Array.from({ length: 8 }, (_, i) => ({
      ticker: `T${i}`,
      expenseRatio: 0.09,
      yield: 0.9,
    }));
    const correlation = Array.from({ length: 8 }, () => Array(8).fill(0.1));
    const result = validateMarketData({ assets, correlation });
    expect(result.valid).toBe(true);
  });
});
