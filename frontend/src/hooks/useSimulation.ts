"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/lib/api";
import { DEFAULT_ASSETS, DEFAULT_RISK_FREE_RATE, buildPayload, makeCorrelation, resizeCorrelation, normalizeStrategyWeights } from "@/lib/defaults";
import type { Asset } from "@/lib/types";
import type { SimSettings } from "@/components/SimulationSettings";
import type { PortfolioResponse, ProjectionResponse, MonteCarloResponse, Strategy, WithdrawalResponse } from "@/lib/types";

const DEFAULT_SETTINGS: SimSettings = {
  initialInvestment: 1_000_000,
  monthlyContribution: 50_000,
  monthlyWithdrawal: 0,
  withdrawalStartMonth: 1,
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
  const [withdrawal, setWithdrawal] = useState<WithdrawalResponse | null>(null);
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
      .catch(() => console.warn("Failed to load strategies"));
  }, []);

  // 手動でアセットが更新された時のハンドラー
  // 重み（weight）が変更された場合は、戦略自動最適化を解除して手動モードにする
  const updateAssets = useCallback((nextAssets: Asset[] | ((prev: Asset[]) => Asset[])) => {
    setAssets((prev) => {
      const resolved = typeof nextAssets === "function" ? nextAssets(prev) : nextAssets;
      const weightChanged = resolved.length !== prev.length || resolved.some((a, i) => Math.abs(a.weight - (prev[i]?.weight ?? 0)) > 1e-4);
      if (weightChanged && settings.strategyId) {
        setSettings((s) => ({ ...s, strategyId: undefined }));
      }
      return resolved;
    });
  }, [settings.strategyId]);

  // 戦略が選択された時、または戦略選択中にリターン/リスクが変わった時に配分を再計算してスライダーに同期
  const isSyncingStrategyRef = useRef(false);
  useEffect(() => {
    if (!settings.strategyId || isSyncingStrategyRef.current) return;

    let cancelled = false;
    const syncStrategyWeights = async () => {
      try {
        isSyncingStrategyRef.current = true;
        const res = await api.allocateStrategy({
          strategy_id: settings.strategyId!,
          assets: assets.map((a) => ({
            name: a.name,
            weight: a.weight,
            expectedReturn: a.expectedReturn,
            volatility: a.volatility,
          })),
          correlations: resizeCorrelation(assets, correlationsRef.current),
          risk_free_rate: DEFAULT_RISK_FREE_RATE,
        });

        if (!cancelled && res.weights && res.weights.length === assets.length) {
          const normalized = normalizeStrategyWeights(res.weights);
          setAssets((prev) => {
            // 重みがすでに一致している場合は再レンダリング防止
            const alreadyMatches = prev.every((a, i) => Math.abs(a.weight - normalized[i]) < 0.1);
            if (alreadyMatches) return prev;
            return prev.map((a, i) => ({ ...a, weight: normalized[i] }));
          });
        }
      } catch {
        console.warn("Failed to allocate strategy");
      } finally {
        isSyncingStrategyRef.current = false;
      }
    };

    void syncStrategyWeights();

    return () => {
      cancelled = true;
    };
  }, [settings.strategyId, assets.length, assets.map((a) => `${a.expectedReturn}_${a.volatility}`).join(",")]);

  const run = useCallback(async () => {
    setBusy(true);
    setError(null);
    const basePayload = buildPayload(assets);
    const base = {
      ...basePayload,
      correlations: resizeCorrelation(assets, correlationsRef.current),
    };
    const sim = {
      ...base,
      initialInvestment: settings.initialInvestment,
      monthlyContribution: settings.monthlyContribution,
      monthlyWithdrawal: settings.monthlyWithdrawal,
      withdrawalStartMonth: settings.withdrawalStartMonth,
      years: settings.years,
    };
    try {
      const [p, proj, mc, w] = await Promise.all([
        api.portfolio(sim),
        api.projection(sim),
        api.monteCarlo({ ...sim, simulations: settings.simulations, seed: null }),
        api.withdrawal({ ...sim, simulations: settings.simulations, seed: null }),
      ]);
      setPortfolio(p);
      setProjection(proj);
      setMonteCarlo(mc);
      setWithdrawal(w);
    } catch (e) {
      setError(e instanceof Error ? e.message : "計算に失敗しました");
    } finally {
      setBusy(false);
    }
  }, [assets, correlations, settings]);

  const resetAll = useCallback(() => {
    setAssets(DEFAULT_ASSETS);
    setSettings((s) => ({ ...s, strategyId: undefined }));
    setCorrelations(makeCorrelation(DEFAULT_ASSETS.length));
  }, []);

  return {
    assets,
    setAssets: updateAssets,
    rawSetAssets: setAssets,
    resetAll,
    correlations,
    setCorrelations,
    settings,
    setSettings,
    strategies,
    portfolio,
    projection,
    monteCarlo,
    withdrawal,
    busy,
    error,
    run,
  };
}
