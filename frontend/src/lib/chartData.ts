import type { ProjectionResponse, MonteCarloResponse } from "@/lib/types";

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