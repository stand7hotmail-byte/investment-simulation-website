export interface Asset {
  name: string;
  weight: number;
  expectedReturn: number;
  volatility: number;
  beta?: number;
  maxDrawdown?: number;
  r_1y?: number;
  r_3y?: number;
  r_5y?: number;
  r_10y?: number;
}

export interface PortfolioRequest {
  assets: {
    name: string;
    weight: number;
    expected_return: number;
    volatility: number;
  }[];
  correlations?: number[][];
  riskFreeRate: number;
  scatterPoints: number;
  frontierPoints: number;
}

export interface ScatterPoint {
  expected_return: number;
  volatility: number;
  is_target: boolean;
}

export interface PortfolioResponse {
  assets: {
    name: string;
    expected_return: number;
    volatility: number;
    weight: number;
  }[];
  expected_return: number;
  volatility: number;
  sharpe: number | null;
  diversification_ratio: number | null;
  risk_contributions: number[];
  correlation_matrix: number[][];
  scatter: ScatterPoint[];
  frontier: ScatterPoint[];
}

export interface ProjectionRequest extends PortfolioRequest {
  initialInvestment: number;
  monthlyContribution: number;
  years: number;
}

export interface WithdrawalRequest extends ProjectionRequest {
  monthly_withdrawal: number;
  withdrawal_start_month: number;
  withdrawal_type: "fixed" | "percentage";
  withdrawal_percentage?: number;
}

export interface ProjectionResponse {
  years: number[];
  balance: number[];
  invested: number[];
  gain: number[];
  total_invested: number;
  final_balance: number;
}

export interface MonteCarloRequest extends ProjectionRequest {
  simulations: number;
  seed?: number;
}

export interface MonteCarloResponse {
  years: number[];
  bands: Record<string, number[]>;
  mean: number[];
  histogram: { counts: number[]; edges: number[] };
  terminal: {
    mean: number;
    median: number;
    p5: number;
    p95: number;
    min: number;
    max: number;
    total_invested: number;
    prob_loss: number;
    prob_double: number;
  };
}

export interface Strategy {
  id: string;
  name: string;
}

export interface StrategyAllocationResponse {
  weights: number[];
}

export interface WithdrawalResponse {
  years: number[];
  months: number;
  total_withdrawn: number;
  survive_count: number;
  deplete_count: number;
  prob_survive: number;
  prob_deplete: number;
  median_depletion_month?: number;
  bands?: {
    p5: number[];
    p25: number[];
    p50: number[];
    p75: number[];
    p95: number[];
  };
  theory_balance?: number[];
  terminal: {
    mean: number;
    median: number;
    p5: number;
    p95: number;
    min: number;
    max: number;
  };
}
