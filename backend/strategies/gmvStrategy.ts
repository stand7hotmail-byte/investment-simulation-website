import { Strategy } from './strategy';

export class GMVStrategy implements Strategy {
  name: string = 'Global Minimum Variance';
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
    
    // Calculate covariance matrix
    const cov: number[][] = new Array(n).fill(0).map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        // Calculate covariance between asset i and j
        const r_i = returns[i];
        const r_j = returns[j];
        let sum = 0;
        for (let k = 0; k < r_i.length; k++) {
          sum += (r_i[k] - r_i[k].mean || 0) * (r_j[k] - r_j[k].mean || 0);
        }
        cov[i][j] = sum / (r_i.length - 1);
      }
    }

    // Solve for minimum variance portfolio weights
    // For simplicity, we'll use a basic approach (in practice, this would use matrix inversion)
    const weights: number[] = new Array(n).fill(1 / n); // Equal weights as placeholder
    
    // Normalize weights to sum to 1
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