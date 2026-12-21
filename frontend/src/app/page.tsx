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
import { handleTabKeyDown } from "@/lib/tabs";
import { AFFILIATE_ENTRIES } from "@/lib/affiliate";
import { AffiliateLink } from "@/components/AffiliateLink";
import { AdSenseAd } from "@/components/AdSenseAd";
import { ConsentBanner } from "@/components/ConsentBanner";

type MobileTab = "inputs" | "results" | "info";
const MOBILE_TABS: MobileTab[] = ["inputs", "results", "info"];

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
    withdrawal,
    busy,
    error,
    run,
  } = useSimulation();

  const [mobileTab, setMobileTab] = useState<MobileTab>("inputs");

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
          id="tab-inputs"
          aria-selected={mobileTab === "inputs"}
          aria-controls="panel-inputs"
          tabIndex={mobileTab === "inputs" ? 0 : -1}
          className={`mobile-tab-btn ${mobileTab === "inputs" ? "active" : ""}`}
          onClick={() => setMobileTab("inputs")}
          onKeyDown={(e) => handleTabKeyDown(e, MOBILE_TABS, mobileTab, setMobileTab)}
        >
          ⚙️ 設定・配分
        </button>
        <button
          type="button"
          role="tab"
          id="tab-results"
          aria-selected={mobileTab === "results"}
          aria-controls="panel-results"
          tabIndex={mobileTab === "results" ? 0 : -1}
          className={`mobile-tab-btn ${mobileTab === "results" ? "active" : ""}`}
          onClick={() => setMobileTab("results")}
          onKeyDown={(e) => handleTabKeyDown(e, MOBILE_TABS, mobileTab, setMobileTab)}
        >
          📊 分析・結果 {portfolio ? "✓" : ""}
        </button>
        <button
          type="button"
          role="tab"
          id="tab-info"
          aria-selected={mobileTab === "info"}
          aria-controls="panel-info"
          tabIndex={mobileTab === "info" ? 0 : -1}
          className={`mobile-tab-btn ${mobileTab === "info" ? "active" : ""}`}
          onClick={() => setMobileTab("info")}
          onKeyDown={(e) => handleTabKeyDown(e, MOBILE_TABS, mobileTab, setMobileTab)}
        >
          ℹ️ 出典・免責
        </button>
      </nav>

      {/* PC: 2カラム並列 / モバイル: タブによる切り替え */}
      <div className="layout-split">
        {/* 左カラム: 入力・設定 */}
        <div
          className="panel-inputs"
          role="tabpanel"
          id="panel-inputs"
          aria-labelledby="tab-inputs"
        >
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
          <AdSenseAd slot="after-asset-editor" />
          <SimulationSettings
            value={settings}
            onChange={setSettings}
            strategies={strategies}
            monteCarlo={monteCarlo}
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
        <div
          className="panel-results"
          role="tabpanel"
          id="panel-results"
          aria-labelledby="tab-results"
        >
          {busy && !portfolio && <div className="loading">計算しています…</div>}

          {portfolio && projection && monteCarlo && (
            <>
              <PortfolioSummary data={portfolio} />
              <AdSenseAd slot="after-projection" />
              <SimulationResults
                portfolio={portfolio}
                projection={projection}
                monteCarlo={monteCarlo}
                years={settings.years}
                simulations={settings.simulations}
                withdrawal={withdrawal}
              />
              {AFFILIATE_ENTRIES.length > 0 && (
                <section className="card" style={{ marginTop: "16px", padding: "16px" }}>
                  <h2 style={{ fontSize: "1rem", margin: "0 0 8px" }}>関連する証券口座・投資サービス</h2>
                  {AFFILIATE_ENTRIES.map((entry) => (
                    <div key={entry.id} style={{ marginBottom: "8px" }}>
                      <AffiliateLink entry={entry} />
                      <span style={{ color: "var(--muted)", fontSize: "0.8rem", marginLeft: "8px" }}>
                        {entry.description}
                      </span>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
        </div>
      </div>

      <AdSenseAd slot="before-disclaimer" />
      {/* 出典・免責事項セクション */}
      <div
        className="page-info-section"
        role="tabpanel"
        id="panel-info"
        aria-labelledby="tab-info"
      >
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
          {" ・ "}
          <Link href="/privacy" style={{ color: "var(--accent)", textDecoration: "none" }}>
            プライバシーポリシー
          </Link>
        <ConsentBanner onConsent={() => {}} />
        </footer>
      </div>
    </main>
  );
}
