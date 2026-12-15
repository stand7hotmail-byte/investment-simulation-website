"use client";

import { useState } from "react";
import { ScatterChart, FutureSimulationChart, HistogramChart, WithdrawalSimulationChart } from "@/components/Charts";
import { formatPercent, formatYen } from "@/lib/format";
import { handleTabKeyDown } from "@/lib/tabs";
import type { PortfolioResponse, ProjectionResponse, MonteCarloResponse, WithdrawalResponse } from "@/lib/types";

interface SimulationResultsProps {
  portfolio: PortfolioResponse;
  projection: ProjectionResponse;
  monteCarlo: MonteCarloResponse;
  years: number;
  simulations: number;
  withdrawal?: WithdrawalResponse | null;
}

type ResultTab = "all" | "projection" | "frontier" | "distribution" | "withdrawal";
const RESULT_TABS: ResultTab[] = ["all", "projection", "frontier", "distribution", "withdrawal"];

export function SimulationResults({
  portfolio,
  projection,
  monteCarlo,
  years,
  simulations,
  withdrawal,
}: SimulationResultsProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("all");

  const showProjection = activeTab === "all" || activeTab === "projection";
  const showFrontier = activeTab === "all" || activeTab === "frontier";
  const showDistribution = activeTab === "all" || activeTab === "distribution";
  const showWithdrawal = activeTab === "all" || activeTab === "withdrawal";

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
          id="tab-all"
          aria-selected={activeTab === "all"}
          aria-controls="result-panel"
          tabIndex={activeTab === "all" ? 0 : -1}
          className={`preset-btn ${activeTab === "all" ? "active-tab" : ""}`}
          style={activeTab === "all" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("all")}
          onKeyDown={(e) => handleTabKeyDown(e, RESULT_TABS, activeTab, setActiveTab)}
        >
          すべて表示
        </button>
        <button
          type="button"
          role="tab"
          id="tab-projection"
          aria-selected={activeTab === "projection"}
          aria-controls="result-panel"
          tabIndex={activeTab === "projection" ? 0 : -1}
          className={`preset-btn ${activeTab === "projection" ? "active-tab" : ""}`}
          style={activeTab === "projection" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("projection")}
          onKeyDown={(e) => handleTabKeyDown(e, RESULT_TABS, activeTab, setActiveTab)}
        >
          📈 積立推移・モンテカルロ
        </button>
        <button
          type="button"
          role="tab"
          id="tab-frontier"
          aria-selected={activeTab === "frontier"}
          aria-controls="result-panel"
          tabIndex={activeTab === "frontier" ? 0 : -1}
          className={`preset-btn ${activeTab === "frontier" ? "active-tab" : ""}`}
          style={activeTab === "frontier" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("frontier")}
          onKeyDown={(e) => handleTabKeyDown(e, RESULT_TABS, activeTab, setActiveTab)}
        >
          🎯 リスク・リターン散布図
        </button>
        <button
          type="button"
          role="tab"
          id="tab-distribution"
          aria-selected={activeTab === "distribution"}
          aria-controls="result-panel"
          tabIndex={activeTab === "distribution" ? 0 : -1}
          className={`preset-btn ${activeTab === "distribution" ? "active-tab" : ""}`}
          style={activeTab === "distribution" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
          onClick={() => setActiveTab("distribution")}
          onKeyDown={(e) => handleTabKeyDown(e, RESULT_TABS, activeTab, setActiveTab)}
        >
          📊 最終資産分布
        </button>
        {withdrawal !== null && (
          <button
            type="button"
            role="tab"
            id="tab-withdrawal"
            aria-selected={activeTab === "withdrawal"}
            aria-controls="result-panel"
            tabIndex={activeTab === "withdrawal" ? 0 : -1}
            className={`preset-btn ${activeTab === "withdrawal" ? "active-tab" : ""}`}
            style={activeTab === "withdrawal" ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" } : {}}
            onClick={() => setActiveTab("withdrawal")}
            onKeyDown={(e) => handleTabKeyDown(e, RESULT_TABS, activeTab, setActiveTab)}
          >
            💸 取り崩し
          </button>
        )}
      </div>

      <div role="tabpanel" id="result-panel" aria-labelledby={`tab-${activeTab}`}>

      {showProjection && (
        <section className="card" aria-label="将来資産シミュレーション">
          <header className="card-head">
            <h2>将来資産シミュレーション</h2>
            <span className="badge">{simulations.toLocaleString()}回試行</span>
          </header>
          <p className="hint">
            期待リターン {formatPercent(portfolio.expected_return, 2)} が毎年実現した場合の理論残高（青実線）と、市場ボラティリティを考慮した確率帯（5%〜95%パーセンタイル）を1枚に表示します。実際の結果は変動します。
          </p>
          <FutureSimulationChart projection={projection} monteCarlo={monteCarlo} />
          <div className="stat-grid" style={{ marginTop: 16 }}>
            <div className="stat">
              <div className="label">最終資産（理論値・期待リターン想定）</div>
              <div className="value accent">{formatYen(projection.final_balance)}</div>
              <div className="sub">{Math.round(projection.final_balance).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">元本合計</div>
              <div className="value">{formatYen(projection.total_invested)}</div>
              <div className="sub">{Math.round(projection.total_invested).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">中央値（50%）</div>
              <div className="value">{formatYen(monteCarlo.terminal.median)}</div>
              <div className="sub">{Math.round(monteCarlo.terminal.median).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">悲観（5%）</div>
              <div className="value">{formatYen(monteCarlo.terminal.p5)}</div>
              <div className="sub">{Math.round(monteCarlo.terminal.p5).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">楽観（95%）</div>
              <div className="value">{formatYen(monteCarlo.terminal.p95)}</div>
              <div className="sub">{Math.round(monteCarlo.terminal.p95).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">元本割れ確率</div>
              <div className="value">{(monteCarlo.terminal.prob_loss * 100).toFixed(1)}%</div>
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

      {showWithdrawal && withdrawal && (
        <section className="card" aria-label="取り崩しシミュレーション">
          <header className="card-head">
            <h2>取り崩しシミュレーション結果</h2>
            <span className="badge">{simulations.toLocaleString()}回試行</span>
          </header>
          <p className="hint">
            期待リターン {formatPercent(portfolio.expected_return, 2)}・リスク {formatPercent(portfolio.volatility, 2)} を前提に、毎月一定額を取り崩し続けた場合の枯渇リスクを試算します。実際の結果は変動します。
          </p>
          {withdrawal.bands && <WithdrawalSimulationChart withdrawal={withdrawal} />}
          <div className="stat-grid" style={{ marginTop: 16 }}>
            <div className="stat">
              <div className="label">生存確率</div>
              <div className="value accent">{(withdrawal.prob_survive * 100).toFixed(1)}%</div>
              <div className="sub">{withdrawal.survive_count} / {simulations} 回</div>
            </div>
            <div className="stat">
              <div className="label">枯渇確率</div>
              <div className="value" style={{ color: "var(--accent)" }}>{(withdrawal.prob_deplete * 100).toFixed(1)}%</div>
              <div className="sub">{withdrawal.deplete_count} / {simulations} 回</div>
            </div>
            <div className="stat">
              <div className="label">中央値枯渇月</div>
              <div className="value">{withdrawal.median_depletion_month ? `${withdrawal.median_depletion_month} ヶ月後` : "全期間生存"}</div>
            </div>
            <div className="stat">
              <div className="label">最終残高中央値</div>
              <div className="value">{formatYen(withdrawal.terminal.median)}</div>
              <div className="sub">{Math.round(withdrawal.terminal.median).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">悲観（5%）</div>
              <div className="value">{formatYen(withdrawal.terminal.p5)}</div>
              <div className="sub">{Math.round(withdrawal.terminal.p5).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">楽観（95%）</div>
              <div className="value">{formatYen(withdrawal.terminal.p95)}</div>
              <div className="sub">{Math.round(withdrawal.terminal.p95).toLocaleString("ja-JP")}円</div>
            </div>
            <div className="stat">
              <div className="label">総取り崩し額（推計）</div>
              <div className="value">{formatYen(withdrawal.total_withdrawn)}</div>
              <div className="sub">{Math.round(withdrawal.total_withdrawn).toLocaleString("ja-JP")}円</div>
            </div>
          </div>
        </section>
      )}

      {showFrontier && (
        <section className="card" aria-label="リスク・リターン散布図">
          <header className="card-head">
            <h2>リスク・リターン散布図（効率的フロンティア）</h2>
          </header>
          <p className="hint">
            点はランダム生成した300通りの配分（灰）、緑線は効率的フロンティア、橙点は現在のポートフォリオです。色付きの点とラベルは各アセットのリスク・リターンです。
          </p>
          <ScatterChart data={portfolio} />
        </section>
      )}
      </div>
    </div>
  );
}
