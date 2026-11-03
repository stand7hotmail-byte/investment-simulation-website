import { Strategy } from './strategy';

export class RiskParityStrategy implements Strategy {
  name: string = 'Risk Parity';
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

    // Calculate asset volatilities (sample standard deviation)
    const volatilities: number[] = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const r = returns[i];
      let sum = 0;
      for (let j = 0; j < r.length; j++) {
        sum += Math.pow(r[j] - r[j].mean || 0, 2);
      }
      volatilities[i] = Math.sqrt(sum / (r.length - 1));
    }

    // Inverse volatility weighting (simplified risk parity)
    const inverseVolSum = volatilities.reduce((sum, v) => sum + 1 / Math.max(v, 1e-10), 0);
    const weights: number[] = volatilities.map(v => (1 / Math.max(v, 1e-10)) / inverseVolSum);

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