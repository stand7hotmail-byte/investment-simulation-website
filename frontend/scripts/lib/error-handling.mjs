export class MarketDataError extends Error {
  constructor(message, public code) {
    super(message);
    this.name = "MarketDataError";
  }
}

export async function retryWithBackoff(fn, maxAttempts = 3) {
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === maxAttempts) throw e;
      await new Promise(r => setTimeout(r, 2500 * i));
    }
  }
}
