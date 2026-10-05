import { validateMarketData } from "../scripts/lib/validate.mjs";

describe("Market Data Validation", () => {
  test("valid structure", () => {
    const result = validateMarketData({ assets: [{ ticker: "SPY", expenseRatio: 0.09, yield: 0.9 }], correlation: [[1]] });
    expect(result.valid).toBe(true);
  });
});
