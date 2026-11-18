"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/lib/api";
import { DEFAULT_ASSETS, DEFAULT_RISK_FREE_RATE, buildPayload, makeCorrelation, resizeCorrelation, normalizeStrategyWeights } from "@/lib/defaults";
import type { Asset } from "@/lib/types";
import type { SimSettings } from "@/components/SimulationSettings";
import type { PortfolioResponse, ProjectionResponse, MonteCarloResponse, Strategy } from "@/lib/types";

const DEFAULT_SETTINGS: SimSettings = {
  initialInvestment: 1_000_000,
  monthlyContribution: 50_000,
  years: 30,
  simulations: 2000,
};

export function useSimulation() {
  const [assets, setAssets] = useState<Asset[]>(DEFAULT_ASSETS);
  const [correlations, setCorrelations] = useState<number[][]>(() => makeCorrelation(DEFAULT_ASSETS.length));
  const [settings, setSettings] = useState<SimSettings>(DEFAULT_SETTINGS);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const correlationsRef = useRef(correlations);

  useEffect(() => { correlationsRef.current = correlations; }, [correlations]);

  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
  const [projection, setProjection] = useState<ProjectionResponse | null>(null);
  const [monteCarlo, setMonteCarlo] = useState<MonteCarloResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCorrelations((prev) => {
      if (prev.length !== assets.length) {
        return resizeCorrelation(assets, prev);
      }
      return prev;
    });
  }, [assets]);

  useEffect(() => {
    api.getStrategies()
      .then((res) => setStrategies(res.strategies || []))
      .catch((err) => console.error("Failed to load strategies", err));
  }, []);

  const run = useCallback(async () => {
    setBusy(true);
    setError(null);
    let currentAssets = assets;
    if (settings.strategyId) {
      try {
        const res = await api.allocateStrategy({
          strategy_id: settings.strategyId,
          assets: currentAssets.map((a) => ({
            name: a.name,
            weight: a.weight,
            expectedReturn: a.expectedReturn,
            volatility: a.volatility,
          })),
          correlations: resizeCorrelation(currentAssets, correlationsRef.current),
          risk_free_rate: DEFAULT_RISK_FREE_RATE,
        });
        if (res.weights && res.weights.length === assets.length) {
          const normalized = normalizeStrategyWeights(res.weights);
          currentAssets = assets.map((a, i) => ({ ...a, weight: normalized[i] }));
        }
      } catch (e) {
        console.error("Failed to allocate strategy", e);
      }
    }
    const basePayload = buildPayload(currentAssets);
    const base = {
      ...basePayload,
      correlations: resizeCorrelation(currentAssets, correlationsRef.current),
    };
    const sim = {
      ...base,
      initialInvestment: settings.initialInvestment,
      monthlyContribution: settings.monthlyContribution,
      years: settings.years,
    };
    try {
      const [p, proj, mc] = await Promise.all([
        api.portfolio(sim),
        api.projection(sim),
        api.monteCarlo({ ...sim, simulations: settings.simulations, seed: null }),
      ]);
      setPortfolio(p);
      setProjection(proj);
      setMonteCarlo(mc);
    } catch (e) {
      setError(e instanceof Error ? e.message : "計算に失敗しました");
    } finally {
      setBusy(false);
    }
  }, [assets, correlations, settings]);

  return { assets, setAssets, correlations, setCorrelations, settings, setSettings, strategies, portfolio, projection, monteCarlo, busy, error, run };
}
