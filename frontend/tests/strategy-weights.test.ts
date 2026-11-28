import { describe, test, expect } from "vitest";
import { normalizeStrategyWeights } from "../src/lib/defaults";

describe("normalizeStrategyWeights", () => {
  test("scales ratio weights (summing to ~1.0) to percentage weights (summing to ~100)", () => {
    const ratioWeights = [0.1, 0.2, 0.3, 0.4];
    const percentageWeights = normalizeStrategyWeights(ratioWeights);

    expect(percentageWeights).toEqual([10, 20, 30, 40]);
    const sum = percentageWeights.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(100, 5);
  });

  test("keeps percentage weights unchanged if already summing to ~100", () => {
    const percentageWeights = [15, 25, 35, 25];
    const result = normalizeStrategyWeights(percentageWeights);

    expect(result).toEqual([15, 25, 35, 25]);
  });

  test("rounds to one decimal place and sums to exactly 100", () => {
    const raw = [0.3333, 0.3333, 0.3334];
    const result = normalizeStrategyWeights(raw);

    // 小数第2位以下が残らない
    result.forEach((w) => {
      expect(Math.abs(w * 10 - Math.round(w * 10))).toBeLessThan(1e-9);
    });
    expect(result.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 5);
  });
});
