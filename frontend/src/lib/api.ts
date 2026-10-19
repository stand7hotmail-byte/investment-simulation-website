const BASE = "";

export function toPayload<T extends Record<string, unknown>>(input: T) {
  return {
    ...input,
    correlations: input.correlations ?? undefined,
  };
}

async function post<T>(path: string, body: unknown): Promise<T> {
  try { require('fs').appendFileSync('/tmp/api_debug.log', JSON.stringify({path, body, ts: new Date().toISOString()}) + '\n'); } catch(e){}
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`API ${path} failed: ${res.status} ${detail.slice(0, 200)}`);
    }
    return res.json() as Promise<T>;
  } catch (e) {
    try { require('fs').appendFileSync('/tmp/api_error.log', `ERROR ${path}: ${e}\n`); } catch(_){}
    throw e;
  }
}

export const api = {
  portfolio: (body: unknown) => post<import("./types").PortfolioResponse>("/api/portfolio", body),
  projection: (body: unknown) => post<import("./types").ProjectionResponse>("/api/projection", body),
  monteCarlo: (body: unknown) => post<import("./types").MonteCarloResponse>("/api/monte-carlo", body),
};
