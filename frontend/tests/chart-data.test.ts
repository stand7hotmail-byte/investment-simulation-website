import { describe, it, expect } from "vitest";
import { buildCombinedRows, buildWithdrawalRows } from "../src/lib/chartData";
import type { ProjectionResponse, MonteCarloResponse, WithdrawalResponse } from "../src/lib/types";

const projection: ProjectionResponse = {
  years: [0, 1, 2],
  balance: [1000000, 1100000, 1210000],
  invested: [1000000, 1060000, 1120000],
  gain: [0, 40000, 90000],
  total_invested: 1120000,
  final_balance: 1210000,
};

const monteCarlo: MonteCarloResponse = {
  years: [0, 1, 2],
  bands: {
    p5: [900000, 800000, 700000],
    p25: [950000, 950000, 1000000],
    p50: [1000000, 1080000, 1180000],
    p75: [1050000, 1200000, 1400000],
    p95: [1100000, 1400000, 1700000],
  },
  mean: [1000000, 1090000, 1200000],
  histogram: { counts: [1, 2, 1], edges: [0, 1, 2, 3] },
  terminal: {
    mean: 1200000,
    median: 1180000,
    p5: 700000,
    p95: 1700000,
    min: 500000,
    max: 2000000,
    total_invested: 1120000,
    prob_loss: 0.1,
    prob_double: 0.2,
  },
};

describe("buildCombinedRows", () => {
  it("merges projection balance/invested with monte-carlo bands by year", () => {
    const rows = buildCombinedRows(projection, monteCarlo);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toEqual({
      year: 0,
      balance: 1000000,
      invested: 1000000,
      p5: 900000,
      p25: 950000,
      p50: 1000000,
      p75: 1050000,
      p95: 1100000,
    });
    expect(rows[2].balance).toBe(1210000);
    expect(rows[2].p95).toBe(1700000);
    expect(rows[2].invested).toBe(1120000);
  });
});

describe("buildWithdrawalRows", () => {
  it("formats withdrawal response into chart rows", () => {
    const mockWithdrawal: WithdrawalResponse = {
      years: [0, 1],
      months: 12,
      total_withdrawn: 600000,
      survive_count: 100,
      deplete_count: 0,
      prob_survive: 1.0,
      prob_deplete: 0.0,
      bands: {
        p5: [1000, 900],
        p25: [1000, 950],
        p50: [1000, 1000],
        p75: [1000, 1050],
        p95: [1000, 1100],
      },
      theory_balance: [1000, 980],
      terminal: { mean: 1000, median: 1000, p5: 900, p95: 1100, min: 800, max: 1200 },
    };
    const rows = buildWithdrawalRows(mockWithdrawal);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      year: 0,
      balance: 1000,
      p5: 1000,
      p25: 1000,
      p50: 1000,
      p75: 1000,
      p95: 1000,
    });
    expect(rows[1].balance).toBe(980);
    expect(rows[1].p50).toBe(1000);
  });

  it("handles empty or missing bands/theory safely", () => {
    const incompleteWithdrawal = {
      years: [0, 1],
      months: 12,
      total_withdrawn: 0,
      survive_count: 0,
      deplete_count: 0,
      prob_survive: 0,
      prob_deplete: 0,
      terminal: { mean: 0, median: 0, p5: 0, p95: 0, min: 0, max: 0 },
    } as unknown as WithdrawalResponse;
    const rows = buildWithdrawalRows(incompleteWithdrawal);
    expect(rows).toEqual([]);
  });
});