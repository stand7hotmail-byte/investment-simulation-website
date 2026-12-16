import { describe, it, expect } from "vitest";
import { DEFAULT_SETTINGS } from "../src/hooks/useSimulation";

describe("DEFAULT_SETTINGS", () => {
  it("includes separate withdrawal parameters with sensible defaults", () => {
    expect(DEFAULT_SETTINGS.withdrawalInitialAsset).toBe(20_000_000);
    expect(DEFAULT_SETTINGS.monthlyWithdrawal).toBe(100_000);
    expect(DEFAULT_SETTINGS.withdrawalYears).toBe(25);
  });

  it("retains accumulation parameters", () => {
    expect(DEFAULT_SETTINGS.initialInvestment).toBe(1_000_000);
    expect(DEFAULT_SETTINGS.monthlyContribution).toBe(50_000);
    expect(DEFAULT_SETTINGS.years).toBe(30);
  });
});