# コラム データ連動グラフ試験追加 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `reit-in-portfolio` コラムに、実データ（`market-data.json`）から動的生成するインタラクティブな比較棒グラフを試験追加する。

**Architecture:** 新規クライアントコンポーネント `ColumnAssetChart.tsx`（recharts）が `MARKET` から VNQ/VNQI/SPY/GLD の実数値を読み取って描画。`[slug]/page.tsx` が対象slugのときのみ本文前に挿入する。

**Tech Stack:** Next.js (App Router), React (client component), TypeScript, Recharts, Vitest

**Spec:** `docs/superpowers/specs/2026-11-30-column-data-chart-design.md`

## Global Constraints
- 新規依存を追加しない（rechartsは既存）。
- 数値は `MARKET`（`market-data.json`）の実データから算出。ハードコードしない。
- クライアントコンポーネントは `"use client"` を先頭に付与。
- 既存テスト・ビルドを壊さない。

## Review Focus
- データ欠損: 対象ティッカーが `MARKET.assets` に存在するか（存在チェック）
- 単位変換: expectedReturn/volatility/yield は小数（0.071等）なので%表示へ変換
- SSG: クライアントコンポーネントがビルドでエラーなく静的生成されること
- 他コラム非表示: reit-in-portfolio以外のslugでは描画されないこと

---

### Task 1: データ抽出ヘルパー＋テスト（TDD）

**Files:**
- Create: `frontend/src/lib/column-chart-data.ts`
- Test: `frontend/tests/column-chart-data.test.ts`

**Interfaces:**
- Consumes: `MARKET` from `frontend/src/lib/defaults.ts`
- Produces: `getColumnAssetRows(tickers: string[]): { ticker, name, expectedReturnPct, volatilityPct, yieldPct }[]`

- [ ] **Step 1: 失敗するテストを書く**
  `getColumnAssetRows(["VNQ","SPY"])` が2行を返し、`expectedReturnPct` が `MARKET` の値×100（例 VNQ 7.1）に丸められることを検証。
- [ ] **Step 2: テスト実行で失敗確認**
  Run: `cd frontend && npm test -- tests/column-chart-data.test.ts`
  Expected: FAIL（モジュール未定義）
- [ ] **Step 3: `column-chart-data.ts` を実装**
  `MARKET.assets` からticker一致を抽出し、小数を%へ変換（`Math.round(v*1000)/10`）。存在しないtickerはスキップ。
- [ ] **Step 4: テスト実行で成功確認**
  Run: `cd frontend && npm test -- tests/column-chart-data.test.ts`
  Expected: PASS
- [ ] **Step 5: コミット**
  `git add frontend/src/lib/column-chart-data.ts frontend/tests/column-chart-data.test.ts && git commit -m "feat: add column chart data helper"`

---

### Task 2: ColumnAssetChartコンポーネント作成

**Files:**
- Create: `frontend/src/components/ColumnAssetChart.tsx`

**Interfaces:**
- Consumes: `getColumnAssetRows` from Task 1
- Produces: デフォルトエクスポート `ColumnAssetChart`（引数なし、内部で対象4ティッカー固定）

- [ ] **Step 1: コンポーネント実装**
  `"use client"`、`getColumnAssetRows(["VNQ","VNQI","SPY","GLD"])` でデータ取得、rechartsのBarChartで期待リターン/リスク/配当利回りをGrouped Barで描画。`ResponsiveContainer` + `figure.card`。
- [ ] **Step 2: 型チェック確認**
  Run: `cd frontend && npx tsc --noEmit`
  Expected: エラーなし
- [ ] **Step 3: コミット**
  `git add frontend/src/components/ColumnAssetChart.tsx && git commit -m "feat: add ColumnAssetChart component"`

---

### Task 3: ページへ挿入＋検証

**Files:**
- Modify: `frontend/src/app/columns/[slug]/page.tsx`

**Interfaces:**
- Consumes: `ColumnAssetChart` from Task 2
- Produces: reit-in-portfolioページでのみグラフ描画

- [ ] **Step 1: import追加と条件描画**
  `ColumnAssetChart` をimportし、`<div className="prose">` の直前に `{slug === "reit-in-portfolio" && <ColumnAssetChart />}` を追加。
- [ ] **Step 2: 全テスト実行**
  Run: `cd frontend && npm test`
  Expected: PASS
- [ ] **Step 3: ビルドでSSG確認**
  Run: `cd frontend && npm run build`
  Expected: ビルド成功、全ページ生成
- [ ] **Step 4: コミット**
  `git add frontend/src/app/columns/[slug]/page.tsx && git commit -m "feat: render data-driven chart on reit-in-portfolio column"`