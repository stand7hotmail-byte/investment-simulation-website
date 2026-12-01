# 全コラム データ連動グラフ展開 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 実データが実在する10コラムに、データ連動のインタラクティブグラフを種別最適化して追加する。

**Architecture:** 純関数ヘルパー群（`column-chart-data.ts`）で `market-data.json` から各グラフ用データを算出。汎用クライアントコンポーネント `ColumnChart.tsx`（variant: bar/scatter/heatmap/line/radar）が描画。`[slug]/page.tsx` がslug→variantマップで条件描画。

**Tech Stack:** Next.js (App Router), React (client), TypeScript, Recharts, Vitest

**Spec:** `docs/superpowers/specs/2026-11-30-column-charts-rollout-design.md`

## Global Constraints
- 新規依存なし（recharts既存）。
- 数値は全て `MARKET`（market-data.json）由来。試算・代理は明記。
- クライアントコンポーネントは `"use client"`。
- 既存33テスト・ビルドを壊さない。新ヘルパーはTDD。

## Review Focus
- データ欠損: 存在しないティッカー/資産のスキップ
- 単位変換: expectedReturn/vol は小数→%、yield は既に%
- 相関行列の次元整合: 14×14と資産数一致
- SSG: 全variantがビルドで静的生成成功
- 対象外slug非表示: マップに無いslugは描画しない

---

### Task 1: データヘルパー追加（TDD）

**Files:**
- Modify: `frontend/src/lib/column-chart-data.ts`
- Test: `frontend/tests/column-chart-data.test.ts`

**Interfaces:**
- Consumes: `MARKET` from `defaults.ts`
- Produces: `getScatterRows()`, `getCorrelationData()`, `getHistoricalReturnRows(tickers)`, `getSharpeRows(tickers)`, `getRiskContributionRows()`, `getRadarRows(tickers)`

- [ ] **Step 1: 失敗テスト追加**
  各ヘルパーの基本動作を検証（scatter件数=資産数、correlation 14×14、sharpe=(ret-rf)/vol、historical が4キー、riskContribution 合計≈100%、radar が指標×資産）。
- [ ] **Step 2: 失敗確認**
  Run: `cd frontend && npm test -- tests/column-chart-data.test.ts`
  Expected: FAIL
- [ ] **Step 3: ヘルパー実装**
  各関数を純関数で実装。riskFreeRate は `MARKET.riskFreeRate`。
- [ ] **Step 4: 成功確認**
  Run: `cd frontend && npm test -- tests/column-chart-data.test.ts`
  Expected: PASS
- [ ] **Step 5: コミット**
  `git add frontend/src/lib/column-chart-data.ts frontend/tests/column-chart-data.test.ts && git commit -m "feat: add data helpers for column chart variants"`

---

### Task 2: 汎用ColumnChartコンポーネント

**Files:**
- Create: `frontend/src/components/ColumnChart.tsx`
- Modify: `frontend/src/app/columns/[slug]/page.tsx`（reit-in-portfolioをColumnChartへ置換）

**Interfaces:**
- Consumes: Task1のヘルパー群
- Produces: `default ColumnChart({ variant }: { variant: "bar"|"scatter"|"heatmap"|"line"|"radar" })`

- [ ] **Step 1: コンポーネント実装**
  variantで分岐。bar=BarChart、scatter=ScatterChart、heatmap=CSS grid or recharts、line=LineChart、radar=RadarChart。`figure.card`+`ResponsiveContainer`。
- [ ] **Step 2: reit-in-portfolioを置換**
  page.tsx の `ColumnAssetChart` を削除し、slug→variantマップに統合。
- [ ] **Step 3: 型チェック**
  Run: `cd frontend && npx tsc --noEmit`
  Expected: エラーなし
- [ ] **Step 4: コミット**
  `git add frontend/src/components/ColumnChart.tsx "frontend/src/app/columns/[slug]/page.tsx" && git commit -m "feat: add generic ColumnChart component"`

---

### Task 3: 10コラムへvariantマッピング＋検証

**Files:**
- Modify: `frontend/src/app/columns/[slug]/page.tsx`

**Interfaces:**
- Consumes: `ColumnChart` from Task2
- Produces: slug→variant マップ（10コラム）

- [ ] **Step 1: マップ定義＋描画**
  ```
  const CHART_VARIANTS: Record<string, ...> = {
    "risk-contribution": "bar",
    "efficient-frontier": "scatter",
    "dividend-vs-growth": "bar",
    "correlation-and-diversification": "heatmap",
    "sharpe-ratio-basics": "bar",
    "max-drawdown-and-risk": "line",
    "all-country-vs-sp500": "line",
    "gold-in-portfolio": "bar",
    "reit-vs-stock-bond": "radar",
    "bond-usefulness": "bar",
    "reit-in-portfolio": "bar",
  };
  ```
  variantがあれば `<ColumnChart variant=... />` を描画。
- [ ] **Step 2: 全テスト**
  Run: `cd frontend && npm test`
  Expected: PASS
- [ ] **Step 3: ビルドSSG**
  Run: `cd frontend && npm run build`
  Expected: 成功、全ページ生成
- [ ] **Step 4: コミット**
  `git add "frontend/src/app/columns/[slug]/page.tsx" && git commit -m "feat: render data-driven charts across 10 columns"`

---

### Task 4: 各コラム本文に「試算/代理」注記とデータ連動の明記

**Files:**
- Modify: 対象10コラムのMarkdown（試算・代理を使うもの: risk-contribution, sharpe-ratio-basics, max-drawdown-and-risk）

**Interfaces:**
- Consumes: なし
- Produces: 注記追加済みMarkdown

- [ ] **Step 1: 注記追加**
  risk-contribution/sharpe-ratio-basics に「本グラフは均等加重からの試算」、max-drawdown-and-risk に「過去実績の代理表示」を追記。
- [ ] **Step 2: テスト・ビルド確認**
  Run: `cd frontend && npm test && npm run build`
  Expected: PASS
- [ ] **Step 3: コミット**
  `git add frontend/content/columns/ && git commit -m "docs: annotate computed and proxy data in columns"`