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
});
