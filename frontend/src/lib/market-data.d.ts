export interface ETFData {
  symbol: string;
  name: string;
  expenseRatio: number;
  yield: number;
  totalAssets: number;
  beta?: number;
  maxDrawdown?: number;
  historicalReturns?: {
    r_1y: number; r_3y: number; r_5y: number; r_10y: number;
  };
}

export interface Asset {
  name: string; weight: number;
  expectedReturn: number; volatility: number;
  expenseRatio?: number; yield?: number; totalAssets?: number;
  beta?: number; maxDrawdown?: number;
  r_1y?: number; r_3y?: number; r_5y?: number; r_10y?: number;
}

export interface MarketDataFile {
  assets: Asset[];
  correlationMatrix: number[][];
  source: string;
  updated: string;
}
