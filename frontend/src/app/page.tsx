"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AssetEditor from "@/components/AssetEditor";
import CorrelationMatrix from "@/components/CorrelationMatrix";
import SimulationSettings from "@/components/SimulationSettings";
import { PortfolioSummary } from "@/components/PortfolioSummary";
import { SimulationResults } from "@/components/SimulationResults";
import { MARKET, DEFAULT_ASSETS, MARKET_TICKER_KEYS } from "@/lib/defaults";
import { useSimulation } from "@/hooks/useSimulation";

type MobileTab = "inputs" | "results" | "info";

export default function Home() {
  const {
    assets,
    setAssets,
    resetAll,
    correlations,
    setCorrelations,
    settings,
    setSettings,
    strategies,
    portfolio,
    projection,
    monteCarlo,
    busy,
    error,
    run,
  } = useSimulation();

  const [mobileTab, setMobileTab] = useState<MobileTab>("inputs");

  useEffect(() => {
    const o = console.error;
    console.error = function (...args: unknown[]) {
      try {
        (window as unknown as Record<string, unknown>).__lastConsoleErr = String(args);
      } catch (e) {}
      return o.apply(console, args);
    };
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  const names = useMemo(() => assets.map((a) => a.name), [assets]);

  const handleRun = async () => {
    await run();
    // モバイルで実行した場合は自動的に結果タブへ遷移
    if (window.innerWidth < 1024) {
      setMobileTab("results");
    }
  };

  return (
    <main className={`page tab-view-${mobileTab}`}>
      <header className="hero">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "8px",
          }}
        >
          <h1 style={{ margin: 0 }}>投資ポートフォリオ シミュレーション</h1>
          <Link
            href="/columns"
            style={{
              padding: "8px 16px",
              background: "#eff6ff",
              color: "var(--accent)",
              border: "1px solid #bfdbfe",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "0.85rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            投資コラム →
          </Link>
        </div>
        <p>
          株式・債券・不動産・金などのアセット配分を自由に調整し、積立シミュレーションと
          モンテカルロ分析で将来の資産推移を検証できます。
        </p>
      </header>

      {/* モバイル用ナビゲーションタブ */}
      <nav className="mobile-tabs" role="tablist" aria-label="表示切り替え">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "inputs"}
          className={`mobile-tab-btn ${mobileTab === "inputs" ? "active" : ""}`}
          onClick={() => setMobileTab("inputs")}
        >
          ⚙️ 設定・配分
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "results"}
          className={`mobile-tab-btn ${mobileTab === "results" ? "active" : ""}`}
          onClick={() => setMobileTab("results")}
        >
          📊 分析・結果 {portfolio ? "✓" : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "info"}
          className={`mobile-tab-btn ${mobileTab === "info" ? "active" : ""}`}
          onClick={() => setMobileTab("info")}
        >
          ℹ️ 出典・免責
        </button>
      </nav>

      {/* PC: 2カラム並列 / モバイル: タブによる切り替え */}
      <div className="layout-split">
        {/* 左カラム: 入力・設定 */}
        <div className="panel-inputs">
          <AssetEditor
            assets={assets}
            onChange={setAssets}
            onReset={resetAll}
            activeStrategyName={
              settings.strategyId
                ? strategies.find((s) => s.id === settings.strategyId)?.name
                : undefined
            }
          />
          <SimulationSettings
            value={settings}
            onChange={setSettings}
            strategies={strategies}
          />
          <CorrelationMatrix
            matrix={correlations}
            names={names}
            onChange={setCorrelations}
          />

          <div className="run-bar">
            <button
              className="run-btn"
              onClick={() => void handleRun()}
              disabled={busy}
              style={{ width: "100%", minHeight: 46 }}
            >
              {busy ? "計算中..." : "シミュレーション再計算"}
            </button>
            <span className="run-note" style={{ display: "block", textAlign: "center" }}>
              パラメータ変更時に自動再計算（試行 {settings.simulations.toLocaleString()}回）
            </span>
            {error && <span className="run-note error">{error}</span>}
          </div>
        </div>

        {/* 右カラム: 結果・チャート */}
        <div className="panel-results">
          {busy && !portfolio && <div className="loading">計算しています…</div>}

          {portfolio && projection && monteCarlo && (
            <>
              <PortfolioSummary data={portfolio} />
              <SimulationResults
                portfolio={portfolio}
                projection={projection}
                monteCarlo={monteCarlo}
                years={settings.years}
                simulations={settings.simulations}
              />
            </>
          )}
        </div>
      </div>

      {/* 出典・免責事項セクション */}
      <div className="page-info-section">
        <div className="disclaimer">
          本サイトは教育目的のシミュレーションです。将来の運用成果を保証するものではありません。
          実際の投資は価格変動・為替・税制・信託報酬等により本試算と異なる可能性があります。
          投資判断はご自身の責任で行ってください。
          <br />
          <br />
          <strong>パラメータの出典:</strong> {MARKET.provenance.source}（
          {MARKET.provenance.period}、{MARKET.provenance.months} ヶ月、
          <code>api.nasdaq.com</code> の実績価格の月次対数収益から Pearson 相関を算出）
          <br />
          無リスク金利は直近10年平均の米国10年債利回り（FRED DGS10: {(MARKET.riskFreeRate * 100).toFixed(2)}%）を使用。
          <br />
          <br />
          <strong>期待リターンとボラティリティの出典（アセット別）</strong>
          <div style={{ overflowX: "auto", marginTop: 8 }}>
            {DEFAULT_ASSETS.map((a, i) => (
              <div
                key={a.name}
                style={{
                  marginBottom: 8,
                  borderBottom: "1px solid #fde68a",
                  paddingBottom: 4,
                  fontSize: "0.78rem",
                }}
              >
                <strong>{a.name}</strong>
                <div>
                  期待リターン {(a.expectedReturn * 100).toFixed(1)}% / ボラティリティ{" "}
                  {(a.volatility * 100).toFixed(1)}%
                </div>
                <div style={{ color: "#666", fontSize: "0.7rem" }}>
                  出典: {MARKET.provenance.assetProvenance[MARKET_TICKER_KEYS[i]] ?? "—"}
                </div>
              </div>
            ))}
          </div>
          <br />
          ※期待リターンとボラティリティは歴史的平均等に基づく設定値であり、将来の予想値ではありません。
        </div>

        <footer
          style={{
            marginTop: "32px",
            textAlign: "center",
            fontSize: "0.85rem",
            color: "var(--muted)",
          }}
        >
          <Link href="/columns" style={{ color: "var(--accent)", textDecoration: "none" }}>
            投資コラム一覧を見る →
          </Link>
        </footer>
      </div>
    </main>
  );
}
