const BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://127.0.0.1:8000";

export function toPayload<T extends Record<string, unknown>>(input: T) {
  return {
    ...input,
    correlations: input.correlations ?? undefined,
  };
}

async function post<T>(path: string, body: unknown): Promise<T> {
  console.log("[DEBUG-API] POST", path, body);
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
}

export const api = {
  portfolio: (body: unknown) => post<import("./types").PortfolioResponse>("/api/portfolio", body),
  projection: (body: unknown) => post<import("./types").ProjectionResponse>("/api/projection", body),
  monteCarlo: (body: unknown) => post<import("./types").MonteCarloResponse>("/api/monte-carlo", body),
};
