"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import AssetEditor from "@/components/AssetEditor";
import CorrelationMatrix from "@/components/CorrelationMatrix";
import SimulationSettings from "@/components/SimulationSettings";
import { PortfolioSummary } from "@/components/PortfolioSummary";
import { SimulationResults } from "@/components/SimulationResults";
import { MARKET, DEFAULT_ASSETS, MARKET_TICKER_KEYS } from "@/lib/defaults";
import { useSimulation } from "@/hooks/useSimulation";

export default function Home() {
  const {
    assets,
    setAssets,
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "8px" }}>
          <h1 style={{ margin: 0 }}>投資ポートフォリオ シミュレーション</h1>
          <Link
            href="/columns"
            style={{
              padding: "6px 14px",
              background: "#eff6ff",
              color: "var(--accent)",
              border: "1px solid #bfdbfe",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "0.85rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            投資コラム →
          </Link>
        </div>
        <p>
          株式・不動産・金・債券などのアセットを自由に組み合わせ、積立資産の推移と
          リスク・リターンの関係をモンテカルロ法で確認できます。
        </p>
        <p className="data-note">
          アセット的价格は<strong>実市場データから算出</strong>しています（
          {MARKET.provenance.period}、{MARKET.provenance.months} ヶ月、
          <code>api.nasdaq.com</code> の実績価格の月次対数収益から Pearson 相関を計算）。
          期待リターンとリスク（σ）は下表の出典の値を、無リスク金利は直近10年平均の
          米国10年債利回り（FRED DGS10）を使っています。
          API が過去10年しか返さないため、相関には長期局面が含まれていません。
          結果は参考値としてご活用ください。
        </p>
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
        <div style={{ overflowX: 'auto' }}>
          {DEFAULT_ASSETS.map((a, i) => (
            <div key={a.name} style={{ marginBottom: 8, borderBottom: '1px solid #fde68a', paddingBottom: 4, fontSize: '0.78rem' }}>
              <strong>{a.name}</strong>
              <div>期待リターン {(a.expectedReturn * 100).toFixed(1)}% / ボラティリティ {(a.volatility * 100).toFixed(1)}%</div>
              <div style={{ color: '#666', fontSize: '0.7rem' }}>
                出典: {(MARKET.provenance.assetProvenance[MARKET_TICKER_KEYS[i]] ?? "—")}
              </div>
            </div>
          ))}
        </div>
        <br />
        ※期待リターンとσは歴史平均であり、将来の予想値ではありません。
      </div>

      <footer style={{ marginTop: "32px", textAlign: "center", fontSize: "0.85rem", color: "var(--muted)" }}>
        <Link href="/columns" style={{ color: "var(--accent)", textDecoration: "none" }}>
          投資コラム一覧を見る
        </Link>
      </footer>
    </main>
  );
}
