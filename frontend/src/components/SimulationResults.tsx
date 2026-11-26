"use client";

import { useState } from "react";
import { ScatterChart, ProjectionChart, MonteCarloChart, HistogramChart } from "@/components/Charts";
import { formatPercent, formatYen } from "@/lib/format";
import type { PortfolioResponse, ProjectionResponse, MonteCarloResponse } from "@/lib/types";

interface SimulationResultsProps {
  portfolio: PortfolioResponse;
  projection: ProjectionResponse;
  monteCarlo: MonteCarloResponse;
  years: number;
  simulations: number;
}

type ResultTab = "all" | "projection" | "frontier" | "distribution";

export function SimulationResults({
  portfolio,
  projection,
  monteCarlo,
  years,
  simulations,
}: SimulationResultsProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("all");

  const showProjection = activeTab === "all" || activeTab === "projection";
  const showFrontier = activeTab === "all" || activeTab === "frontier";
  const showDistribution = activeTab === "all" || activeTab === "distribution";

  return (
    <div className="results-container">
      <div
        role="tablist"
        aria-label="シミュレーション結果表示切り替え"
        style={{
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          marginBottom: 16,
          background: "var(--card)",
          padding: "6px",
          borderRadius: "8px",
          border: "1px solid var(--border)",
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "all"}
          className={`preset-btn ${activeTab === "all" ? "active-tab" : ""}`}
          style={activeTab === "all" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("all")}
        >
          すべて表示
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "projection"}
          className={`preset-btn ${activeTab === "projection" ? "active-tab" : ""}`}
          style={activeTab === "projection" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("projection")}
        >
          📈 積立推移・モンテカルロ
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "frontier"}
          className={`preset-btn ${activeTab === "frontier" ? "active-tab" : ""}`}
          style={activeTab === "frontier" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("frontier")}
        >
          🎯 リスク・リターン散布図
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "distribution"}
          className={`preset-btn ${activeTab === "distribution" ? "active-tab" : ""}`}
          style={activeTab === "distribution" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("distribution")}
        >
          📊 最終資産分布
        </button>
      </div>

      {showProjection && (
        <section className="card" aria-label="積立資産推移（確定シナリオ）">
          <header className="card-head">
            <h2>積立資産推移（確定シナリオ）</h2>
            <span className="badge">{years}年後: {formatYen(projection.final_balance)}</span>
          </header>
          <p className="hint">
            期待リターン {formatPercent(portfolio.expected_return, 2)} が毎年実現された場合の理論上の推移です。
          </p>
          <ProjectionChart data={projection} />
          <div className="stat-grid" style={{ marginTop: 16 }}>
            <div className="stat">
              <div className="label">最終資産</div>
              <div className="value accent">{formatYen(projection.final_balance)}</div>
              <div className="sub">{Math.round(projection.final_balance).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">元本合計</div>
              <div className="value">{formatYen(projection.total_invested)}</div>
              <div className="sub">{Math.round(projection.total_invested).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">運用益</div>
              <div className="value">{formatYen(projection.final_balance - projection.total_invested)}</div>
              <div className="sub">{Math.round(projection.final_balance - projection.total_invested).toLocaleString("ja-JP")}円</div>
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
      )}

      {showProjection && (
        <section className="card" aria-label="モンテカルロ・シミュレーション">
          <header className="card-head">
            <h2>モンテカルロ・シミュレーション（確率推移）</h2>
            <span className="badge">{simulations.toLocaleString()}回試行</span>
          </header>
          <p className="hint">
            市場ボラティリティを考慮し、将来起こりうる推移の幅（5%〜95%パーセンタイル）を予測します。
          </p>
          <MonteCarloChart data={monteCarlo} />
          <div className="stat-grid" style={{ margin: "18px 0" }}>
            <div className="stat">
              <div className="label">中央値（50%）</div>
              <div className="value accent">{formatYen(monteCarlo.terminal.median)}</div>
              <div className="sub">{Math.round(monteCarlo.terminal.median).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">悲観シナリオ（5%）</div>
              <div className="value">{formatYen(monteCarlo.terminal.p5)}</div>
              <div className="sub">{Math.round(monteCarlo.terminal.p5).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">楽観シナリオ（95%）</div>
              <div className="value">{formatYen(monteCarlo.terminal.p95)}</div>
              <div className="sub">{Math.round(monteCarlo.terminal.p95).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">元本割れ確率</div>
              <div className="value">{(monteCarlo.terminal.prob_loss * 100).toFixed(1)}%</div>
            </div>
            <div className="stat">
              <div className="label">元本2倍確率</div>
              <div className="value">{(monteCarlo.terminal.prob_double * 100).toFixed(1)}%</div>
            </div>
          </div>
        </section>
      )}

      {showDistribution && (
        <section className="card" aria-label="最終資産の分布">
          <header className="card-head">
            <h2>{years}年後の最終資産分布ヒストグラム</h2>
          </header>
          <p className="hint">
            {simulations.toLocaleString()}回のシミュレーションにおける満期資産の出現頻度です（赤破線は元本）。
          </p>
          <HistogramChart data={monteCarlo} />
        </section>
      )}

      {showFrontier && (
        <section className="card" aria-label="リスク・リターン散布図">
          <header className="card-head">
            <h2>リスク・リターン散布図（効率的フロンティア）</h2>
          </header>
          <p className="hint">
            青点はランダム生成した300通りの配分、緑線は効率的フロンティア、橙点は現在のポートフォリオです。
          </p>
          <ScatterChart data={portfolio} />
        </section>
      )}
    </div>
  );
}
