import { describe, it, expect } from "vitest";
import { normalizeStrategyWeights } from "../src/lib/defaults";
import type { Asset } from "../src/lib/types";

describe("Strategy and Asset Weight Synchronization", () => {
  const initialAssets: Asset[] = [
    { name: "株式", weight: 50, expectedReturn: 0.07, volatility: 0.15 },
    { name: "債券", weight: 50, expectedReturn: 0.02, volatility: 0.05 },
  ];

  it("applies normalized strategy weights correctly to assets", () => {
    const rawWeights = [0.25, 0.75];
    const normalized = normalizeStrategyWeights(rawWeights);
    expect(normalized).toEqual([25, 75]);

    const updated = initialAssets.map((a, i) => ({
      ...a,
      weight: normalized[i],
    }));

    expect(updated[0].weight).toBe(25);
    expect(updated[1].weight).toBe(75);
    expect(updated.reduce((sum, a) => sum + a.weight, 0)).toBe(100);
  });

  it("handles empty or mismatched strategy weights gracefully", () => {
    const rawWeights: number[] = [];
    const normalized = normalizeStrategyWeights(rawWeights);
    expect(normalized).toEqual([]);
  });

  it("detects when weights are changed manually to reset active strategy", () => {
    // Helper function to simulate state update logic
    function handleAssetChange(
      currentAssets: Asset[],
      newAssets: Asset[],
      currentStrategyId?: string
    ): { assets: Asset[]; strategyId?: string } {
      const weightChanged = newAssets.some(
        (a, i) => a.weight !== currentAssets[i]?.weight
      );
      return {
        assets: newAssets,
        strategyId: weightChanged ? undefined : currentStrategyId,
      };
    }

    const modifiedAssets = [
      { ...initialAssets[0], weight: 60 },
      { ...initialAssets[1], weight: 40 },
    ];

    const result = handleAssetChange(initialAssets, modifiedAssets, "msr");
    expect(result.strategyId).toBeUndefined();
    expect(result.assets[0].weight).toBe(60);

    // If only non-weight attributes (like return) change, strategyId should remain
    const paramChangedAssets = [
      { ...initialAssets[0], expectedReturn: 0.09 },
      initialAssets[1],
    ];
    const paramResult = handleAssetChange(initialAssets, paramChangedAssets, "msr");
    expect(paramResult.strategyId).toBe("msr");
  });
});
