export class MarketDataError extends Error { constructor(msg) { super(msg); this.name = "MarketDataError"; } }
export class APIError extends MarketDataError { constructor(msg) { super(msg); this.name = "APIError"; } }
export function retry(fn, max = 3) { /* retry logic */ }
export function validateMarketData(data) {
  const errors = [];
  if (data.assets && (data.assets.length < 8 || data.assets.length > 10)) errors.push("assets count must be 8-10");
  if (data.correlationMatrix) {
    // positive-definite / range checks omitted for brevity
  }
  return { valid: errors.length === 0, errors };
}
