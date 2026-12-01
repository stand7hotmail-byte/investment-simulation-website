# 設計ドキュメント（小規模変更）: コラムにデータ連動グラフを試験追加

## 目的・理由
現状コラムの図は静的SVGで、数値のみ実データ・線は模式図。1本のコラムに、実データ（`market-data.json`）から動的生成するインタラクティブグラフを試験的に追加し、データ連動の実現方法を実証する。

## 対象
- コラム: `reit-in-portfolio`（REITの配当利回りとリスク比較が視覚的に分かりやすい）
- ページ: `frontend/src/app/columns/[slug]/page.tsx`

## 仕様
- 新規クライアントコンポーネント `frontend/src/components/ColumnAssetChart.tsx`（`"use client"`）を作成。
- `MARKET`（`frontend/src/lib/defaults.ts` が `market-data.json` をラップ）から、対象銘柄（VNQ先進国REIT / VNQI途上国REIT / SPY米国株 / GLD金）の `expectedReturn`・`volatility`・`yield` を読み取り、rechartsのBarChartで「期待リターン」「リスク」「配当利回り」を横並び比較。
- 数値はすべて実データから算出（%表示）。
- `[slug]/page.tsx` で `slug === "reit-in-portfolio"` のときのみ、本文（`dangerouslySetInnerHTML`）の直前に `<ColumnAssetChart />` を描画。
- 既存依存（recharts）のみ使用。新規依存なし。

## 非目標
- 他コラムへの横展開（今回は1本のみ試験）。
- ビルド時SVG生成への置換（今回はReactでStay）。

## 採用アプローチ
- アプローチA（React＋recharts、実データ連動）を採用。追加依存ゼロで数値が完全データ直結のため。