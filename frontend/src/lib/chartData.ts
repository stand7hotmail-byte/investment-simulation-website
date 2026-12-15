import type { ProjectionResponse, MonteCarloResponse, WithdrawalResponse } from "@/lib/types";

export interface CombinedRow {
  year: number;
  balance: number;
  invested: number;
  p5: number;
  p25: number;
  p50: number;
  p75: number;
  p95: number;
}

export function buildCombinedRows(
  projection: ProjectionResponse,
  monteCarlo: MonteCarloResponse
): CombinedRow[] {
  const bands = monteCarlo.bands;
  return projection.years.map((year, i) => ({
    year,
    balance: projection.balance[i],
    invested: projection.invested[i],
    p5: bands.p5[i],
    p25: bands.p25[i],
    p50: bands.p50[i],
    p75: bands.p75[i],
    p95: bands.p95[i],
  }));
}

export interface WithdrawalCombinedRow {
  year: number;
  balance: number;
  p5: number;
  p25: number;
  p50: number;
  p75: number;
  p95: number;
}

export function buildWithdrawalRows(withdrawal: WithdrawalResponse): WithdrawalCombinedRow[] {
  if (!withdrawal.bands || !withdrawal.theory_balance || !withdrawal.years) return [];
  const bands = withdrawal.bands;
  const theory = withdrawal.theory_balance;
  return withdrawal.years.map((year, i) => ({
    year,
    balance: theory[i] ?? 0,
    p5: bands.p5[i] ?? 0,
    p25: bands.p25[i] ?? 0,
    p50: bands.p50[i] ?? 0,
    p75: bands.p75[i] ?? 0,
    p95: bands.p95[i] ?? 0,
  }));
}