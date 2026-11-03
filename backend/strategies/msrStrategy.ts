import { Strategy } from './strategy';

export class MSRStrategy implements Strategy {
  name: string = 'Maximum Sharpe Ratio';
  private parameters: Record<string, any>;

  constructor(parameters: Record<string, any> = {}) {
    this.parameters = parameters;
  }

  getParameters(): Record<string, any> {
    return this.parameters;
  }

  setParameters(params: Record<string, any>): void {
    this.parameters = { ...this.parameters, ...params };
  }

  async allocateAssets(portfolio: any, marketData: any): Promise<any> {
    const { assets, returns } = marketData;
    const n = assets.length;
    
    // Calculate expected returns (mean of each asset)
    const expectedReturns: number[] = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const r = returns[i];
      let sum = 0;
      for (let j = 0; j < r.length; j++) {
        sum += r[j] - r[j].mean || 0;
      }
      expectedReturns[i] = sum / (r.length - 1);
    }

    // Calculate covariance matrix
    const cov: number[][] = new Array(n).fill(0).map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const r_i = returns[i];
        const r_j = returns[j];
        let sum = 0;
        for (let k = 0; k < r_i.length; k++) {
          sum += (r_i[k] - r_i[k].mean || 0) * (r_j[k] - r_j[k].mean || 0);
        }
        cov[i][j] = sum / (r_i.length - 1);
      }
    }

    // Calculate inverse of covariance matrix (simplified approach)
    // In practice, this would require a proper matrix inversion
    // For now, we'll use a simplified approach that weights assets by their Sharpe ratio
    
    // Calculate asset Sharpe ratios (assuming risk-free rate = 0)
    const sharpeRatios: number[] = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const stdDev = Math.sqrt(cov[i][i]);
      sharpeRatios[i] = expectedReturns[i] / Math.max(stdDev, 1e-10);
    }

    // Calculate weights proportional to Sharpe ratio
    const sharpeSum = sharpeRatios.reduce((sum, sr) => sum + sr, 0);
    const weights: number[] = sharpeRatios.map(sr => sr / sharpeSum);

    // Normalize weights to sum to 1 (should already be normalized, but ensure)
    const weightSum = weights.reduce((sum, w) => sum + w, 0);
    const normalizedWeights = weights.map(w => w / weightSum);

    return {
      ...portfolio,
      allocation: normalizedWeights,
      strategy: this.name,
      weights: normalizedWeights.reduce((acc: any, w, i) => {
        acc[assets[i]] = w;
        return acc;
      }, {})
    };
  }
}