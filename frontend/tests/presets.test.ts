import { describe, test, expect } from "vitest";
import { getEqualWeights, getStocksOnlyWeights } from "../src/lib/presets";
import { DEFAULT_ASSETS } from "../src/lib/defaults";

describe("portfolio presets", () => {
  test("getEqualWeights distributes 100% equally among assets", () => {
    const assets = DEFAULT_ASSETS.slice(0, 4);
    const result = getEqualWeights(assets);
    expect(result.map((a) => a.weight)).toEqual([25, 25, 25, 25]);
  });

  test("getStocksOnlyWeights assigns 100% to stock assets", () => {
    const assets = [
      { name: "全世界株式", weight: 50, expectedReturn: 0.08, volatility: 0.18 },
      { name: "米国総合債券", weight: 50, expectedReturn: 0.03, volatility: 0.06 },
    ];
    const result = getStocksOnlyWeights(assets);
    expect(result[0].weight).toBe(100);
    expect(result[1].weight).toBe(0);
  });
});
