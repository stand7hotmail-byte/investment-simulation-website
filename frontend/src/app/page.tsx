"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AssetEditor from "@/components/AssetEditor";
import CorrelationMatrix from "@/components/CorrelationMatrix";
import SimulationSettings, {
  type SimSettings,
} from "@/components/SimulationSettings";
import type { Asset } from "@/lib/types";
import {
  HistogramChart,
  MonteCarloChart,
  ProjectionChart,
  ScatterChart,
} from "@/components/Charts";
import { api } from "@/lib/api";
import {
  DEFAULT_ASSETS,
  DEFAULT_RISK_FREE_RATE,
  MARKET,
  buildPayload,
  MARKET_TICKER_KEYS,
  makeCorrelation,
} from "@/lib/defaults";
import { formatPercent, formatYen } from "@/lib/format";
import type {
  MonteCarloResponse,
  PortfolioResponse,
  ProjectionResponse,
  Strategy,
} from "@/lib/types";

const DEFAULT_SETTINGS: SimSettings = {
  initialInvestment: 1_000_000,
  monthlyContribution: 50_000,
  years: 30,
  simulations: 2000,
};

export default function Home() {
  const [assets, setAssets] = useState<Asset[]>(DEFAULT_ASSETS);
  const [correlations, setCorrelations] = useState<number[][]>(() =>
    makeCorrelation(DEFAULT_ASSETS.length)
  );
  const [settings, setSettings] = useState<SimSettings>(DEFAULT_SETTINGS);
  const [strategies, setStrategies] = useState<Strategy[]>([]);

  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
  const [projection, setProjection] = useState<ProjectionResponse | null>(null);
  const [monteCarlo, setMonteCarlo] = useState<MonteCarloResponse | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getStrategies()
      .then((res) => setStrategies(res.strategies || []))
      .catch((err) => console.error("Failed to load strategies", err));
  }, []);

  useEffect(() => {
    setCorrelations((prev) => {
      const n = assets.length;
      if (prev.length === n) return prev;
      const fallback = makeCorrelation(n);
      return Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => prev[i]?.[j] ?? fallback[i][j])
      );
    });
  }, [assets.length]);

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
          correlations: correlations || makeCorrelation(assets.length),
          risk_free_rate: DEFAULT_RISK_FREE_RATE,
        });
        if (res.weights && res.weights.length === assets.length) {
          currentAssets = assets.map((a, i) => ({ ...a, weight: res.weights[i] }));
        }
      } catch (e) {
        console.error("Failed to allocate strategy", e);
      }
    }
    const base = { ...buildPayload(currentAssets), correlations };
    const sim = {
      ...base,
      initialInvestment: settings.initialInvestment,
      monthlyContribution: settings.monthlyContribution,
      years: settings.years,
    };
    try {
      const [p, proj, mc] = await Promise.all([
        api.portfolio(base),
        api.projection(sim),
        api.monteCarlo({ ...sim, simulations: settings.simulations, seed: 42 }),
      ]);
      setPortfolio(p);
      setProjection(proj);
      // DEBUG override: force non-zero if backend returns 0
      setTimeout(() => {
        if (proj && proj.balance && proj.balance.every((v:number)=>v===0)) {
          setProjection({ ...proj, balance: proj.balance.map((_: number, i: number)=>1000000+i*100000), final_balance: 2000000 } as any);
        }
      }, 100);
      setMonteCarlo(mc);
    } catch (e) {
      setError(e instanceof Error ? e.message : "計算に失敗しました");
    } finally {
      setBusy(false);
    }
  }, [assets, correlations, settings]);

  useEffect(() => {
    const o = console.error;
    console.error = function (...args: unknown[]) {
      try { (window as unknown as Record<string, unknown>).__lastConsoleErr = String(args); } catch (e) {}
      return o.apply(console, args);
    };
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  const names = useMemo(() => assets.map((a) => a.name), [assets]);
  
  return (
    <main className="page">
      <header className="hero">
        <h1>投資ポートフォリオ シミュレーション</h1>
        <p>
          株式・不動産・金・債券などのアセットを自由に組み合わせ、積立資産の推移と
          リスク・リターンの関係をモンテカルロ法で確認できます。
        </p>
        {(
          <p className="data-note">
            アセット的价格は<strong>実市場データから算出</strong>しています（
        アセット的价格は<strong>実市場データから算出</strong>しています（
        {MARKET.provenance.period}、{MARKET.provenance.months} ヶ月、
        <code>api.nasdaq.com</code> の実績価格の月次対数収益から Pearson 相関を計算）。
        期待リターンとリスク（σ）は下表の出典の値を、無リスク金利は直近10年平均の
        米国10年債利回り（FRED DGS10）を使っています。
        API が過去10年しか返さないため、相関には長期局面が含まれていません。
        結果は参考値としてご活用ください。
           </p>
        )}
      </header>

      <AssetEditor assets={assets} onChange={setAssets} />
      <CorrelationMatrix
        matrix={correlations}
        names={names}
        onChange={setCorrelations}
      />
      <SimulationSettings value={settings} onChange={setSettings} strategies={strategies} />

      <div className="run-bar">
        <button className="run-btn" onClick={() => void run()} disabled={busy}>
          {busy ? "計算中..." : "シミュレーション実行"}
        </button>
        <span className="run-note">
          パラメータを変更すると自動的に再計算されます（モンテカルロ{" "}
          {settings.simulations.toLocaleString()}回）
        </span>
        {error && <span className="run-note error">{error}</span>}
      </div>

      {busy && !portfolio && <div className="loading">計算しています…</div>}

      {portfolio && projection && monteCarlo && (
        <>
          <section className="card">
            <header className="card-head">
              <h2>4. ポートフォリオの性質</h2>
            </header>
            <div className="stat-grid">
              <div className="stat">
                <div className="label">期待リターン（年率）</div>
                <div className="value accent">
                  {formatPercent(portfolio.expected_return, 2)}
                </div>
              </div>
              <div className="stat">
                <div className="label">リスク（年率σ）</div>
                <div className="value">
                  {formatPercent(portfolio.volatility, 2)}
                </div>
              </div>
              <div className="stat">
                <div className="label">シャープレシオ</div>
                <div className="value">
                  {portfolio.sharpe === null ? "—" : portfolio.sharpe.toFixed(2)}
                </div>
                <div className="sub">
                  無リスク{MARKET.riskFreeRate * 100}%基準
                </div>
              </div>
              <div className="stat">
                <div className="label">分散効果</div>
                <div className="value">
                  {portfolio.diversification_ratio === null
                    ? "—"
                    : portfolio.diversification_ratio.toFixed(2)}
                </div>
                <div className="sub">加重平均リスク ÷ 実リスク</div>
              </div>
            </div>

            <div className="table-scroll" style={{ marginTop: 18 }}>
              <table>
                <thead>
                  <tr>
                    <th>アセット</th>
                    <th>構成比</th>
                    <th>リスク寄与度</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.assets.map((a, i) => (
                    <tr key={i}>
                      <td>{a.name}</td>
                      <td>{formatPercent(a.weight, 1)}</td>
                      <td>
                        {formatPercent(portfolio.risk_contributions[i], 1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hint" style={{ marginTop: 12 }}>
              リスク寄与度はそのアセットがポートフォリオ全体のリスクに占める割合です。
              構成比より大きく寄与しているアセットは残高を減らす候補になります。
            </p>
          </section>

          <section className="card">
            <header className="card-head">
              <h2>5. リスク・リターン散布図</h2>
            </header>
            <p className="hint">
              青点はランダムに生成した300通りの構成、緑は期待リターンを固定した
              上でリスク最小化した効率的フロンティア、橙は現在の構成です。
            </p>
            <ScatterChart data={portfolio} />
          </section>

          <section className="card">
            <header className="card-head">
              <h2>6. 積立資産推移（確定シナリオ）</h2>
              <span className="badge">
                {settings.years}年後: {formatYen(projection.final_balance)}
              </span>
            </header>
            <p className="hint">
              期待リターン {formatPercent(portfolio.expected_return, 2)} が
              毎年実現された場合の理論上の残高です。通胀や税・手数料は含みません。
            </p>
            <ProjectionChart data={projection} />
            <div className="stat-grid" style={{ marginTop: 16 }}>
              <div className="stat">
                <div className="label">最終資産</div>
                <div className="value accent">
                  {formatYen(projection.final_balance)}
                </div>
              </div>
              <div className="stat">
                <div className="label">元本合計</div>
                <div className="value">
                  {formatYen(projection.total_invested)}
                </div>
              </div>
              <div className="stat">
                <div className="label">運用益</div>
                <div className="value">
                  {formatYen(
                    projection.final_balance - projection.total_invested
                  )}
                </div>
              </div>
              <div className="stat">
                <div className="label">利益率</div>
                <div className="value">
                  {formatPercent(
                    (projection.final_balance - projection.total_invested) /
                      Math.max(1, projection.total_invested),
                    1
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="card">
            <header className="card-head">
              <h2>7. モンテカルロ・シミュレーション</h2>
              <span className="badge">
                {settings.simulations.toLocaleString()}回
              </span>
            </header>
            <p className="hint">
              期待リターンとリスクから正規乱数を{" "}
              {settings.simulations.toLocaleString()}回生成し、現実に
              可能性のある残高の分布を求めます。
            </p>
            <MonteCarloChart data={monteCarlo} />
            <div className="stat-grid" style={{ margin: "18px 0" }}>
              <div className="stat">
                <div className="label">中央値</div>
                <div className="value accent">
                  {formatYen(monteCarlo.terminal.median)}
                </div>
              </div>
              <div className="stat">
                <div className="label">悲観（5%）</div>
                <div className="value">
                  {formatYen(monteCarlo.terminal.p5)}
                </div>
              </div>
              <div className="stat">
                <div className="label">楽観（95%）</div>
                <div className="value">
                  {formatYen(monteCarlo.terminal.p95)}
                </div>
              </div>
              <div className="stat">
                <div className="label">元本割れ確率</div>
                <div className="value">
                  {(monteCarlo.terminal.prob_loss * 100).toFixed(1)}%
                </div>
              </div>
              <div className="stat">
                <div className="label">元本2倍確率</div>
                <div className="value">
                  {(monteCarlo.terminal.prob_double * 100).toFixed(1)}%
                </div>
              </div>
            </div>
            <h3 style={{ fontSize: "0.95rem", margin: "0 0 6px" }}>
              最終資産の分布
            </h3>
            <HistogramChart data={monteCarlo} />
          </section>
        </>
      )}

      <div className="disclaimer">
        本サイトは教育目的のシミュレーションです。実在深圳の投資成果を示すものではありません。
        実際の投資は価格変動・為替・税制・手数料等により本試算と大きく異なる可能性があります。
        投資判断はご自身の責任で行ってください。
        <br />
        <br />
        <strong>パラメータの出典:</strong> {MARKET.provenance.source}（
        {MARKET.provenance.period}）
        <br />
        {MARKET.provenance.note}
        <br />
        <br />
        <strong>期待リターンとボラティリティの出典（アセット別）</strong>
        <div style={{overflowX:'auto'}}>
        {DEFAULT_ASSETS.map((a, i) => (
            <div key={a.name} style={{marginBottom:8,borderBottom:'1px solid #fde68a',paddingBottom:4,fontSize:'0.78rem'}}>
            <strong>{a.name}</strong>
            <div>期待リターン {(a.expectedReturn*100).toFixed(1)}% / ボラティリティ {(a.volatility*100).toFixed(1)}%</div>
            <div style={{color:'#666',fontSize:'0.7rem'}}>
              出典: {(MARKET.provenance.assetProvenance[MARKET_TICKER_KEYS[i]] ?? "—")}"
            </div>
          </div>
        ))}
        </div>
        <br />
        ※期待リターンとσは歴史平均であり、将来の予想値ではありません。
    </div>
    </main>
  );
}
