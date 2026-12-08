import { Asset, PortfolioRequest, ProjectionRequest, MonteCarloRequest, Strategy, StrategyAllocationResponse } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "";

/**
 * Render の無料枠はスリープ後にコールドスタート（最大約60秒）が発生するため、
 * タイムアウトは起動待ち分を吸収できる 90 秒に設定する。
 */
export const REQUEST_TIMEOUT_MS = 90_000;

async function post<T>(path: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`API ${path} failed: ${res.status} ${detail.slice(0, 200)}`);
    }
    return res.json() as Promise<T>;
  } catch (e) {
    clearTimeout(timeoutId);
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error(`API ${path} timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
    }
    throw e;
  }
}

async function get<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}${path}`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`API ${path} failed: ${res.status} ${detail.slice(0, 200)}`);
    }
    return res.json() as Promise<T>;
  } catch (e) {
    clearTimeout(timeoutId);
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error(`API ${path} timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
    }
    throw e;
  }
}

export const api = {
  portfolio: (body: unknown) => post<import("./types").PortfolioResponse>("/api/portfolio", body),
  projection: (body: unknown) => post<import("./types").ProjectionResponse>("/api/projection", body),
  monteCarlo: (body: unknown) => post<import("./types").MonteCarloResponse>("/api/monte-carlo", body),
  withdrawal: (body: unknown) => post<import("./types").WithdrawalResponse>("/api/withdrawal", body),
  getStrategies: () => get<{ strategies: Strategy[] }>("/api/strategies"),
  allocateStrategy: (body: { strategy_id: string; assets: Asset[]; correlations?: number[][]; risk_free_rate?: number }) =>
    post<import("./types").StrategyAllocationResponse>("/api/strategy/allocate", body),
};