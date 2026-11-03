export interface Strategy {
  name: string;
  getParameters(): Record<string, any>;
  setParameters(params: Record<string, any>): void;
  allocateAssets(portfolio: any, marketData: any): Promise<any>; // Placeholder for asset allocation logic
}
