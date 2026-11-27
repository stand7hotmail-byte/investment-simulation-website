export class MarketDataError extends Error {
  constructor(msg) {
    super(msg);
    this.name = "MarketDataError";
  }
}

export class APIError extends MarketDataError {
  constructor(msg) {
    super(msg);
    this.name = "APIError";
  }
}
