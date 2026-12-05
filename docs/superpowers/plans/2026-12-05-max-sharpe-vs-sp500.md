# 最大シャープレシオ vs S&P500 コラム追加 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** S&P500が評判でも最大シャープレシオは全く別の配分になることを示すコラムを追加する。

**Architecture:** 既存のMarkdownコラム機構に新規ファイルを追加し、`ColumnChart` の `sharpe` variantでSPY/VWOB/BTCのシャープを比較。本文に最大シャープ配分とSPYの比較表を記載。

**Tech Stack:** Next.js, TypeScript, marked, gray-matter, recharts, vitest.

**Spec:** `docs/superpowers/specs/2026-12-05-max-sharpe-vs-sp500-design.md`

## Global Constraints

- 数値は `frontend/src/lib/market-data.json` の実データから算出した値のみ使用。
- 新規の静的SVGは作らない。データ連動グラフは既存 `sharpe` variantを利用。
- 既存のMarkdown frontmatter形式（title, date, description）に従う。
- 新しい依存関係は追加しない。

## Review Focus

- 新規slugが `getAllColumns` に含まれ、メタデータが空でないこと。
- `page.tsx` のマップ追加でビルドが壊れないこと。
- 本文の数値が実データと一致すること（VWOB 96.56%, BTC 3.44%, シャープ0.856, SPY 0.457）。

---

### Task 1: 新規コラム `max-sharpe-vs-sp500` を追加

**Files:**
- Create: `frontend/content/columns/max-sharpe-vs-sp500.md`
- Modify: `frontend/src/app/columns/[slug]/page.tsx:8-20`
- Test: `frontend/tests/columns.test.ts:43-57`

**Interfaces:**
- Consumes: `getAllColumns`, `getColumnBySlug`, `ColumnChart` variant `sharpe`.
- Produces: 新規slug `max-sharpe-vs-sp500` がコラム一覧・詳細ページ・テストに反映される。

- [ ] **Step 1: 失敗するテストを書く**

`frontend/tests/columns.test.ts` の `expectedNewSlugs` に `"max-sharpe-vs-sp500"` を追加。

```ts
const expectedNewSlugs = [
  "rebalancing-benefits",
  "sharpe-ratio-basics",
  "max-drawdown-and-risk",
  "all-country-vs-sp500",
  "gold-in-portfolio",
  "max-sharpe-vs-sp500",
];
```

- [ ] **Step 2: テストを実行して失敗を確認**

Run: `cd frontend && npm test -- columns.test.ts`
Expected: FAIL（slugが存在しない）

- [ ] **Step 3: 新規Markdownファイルを作成**

`frontend/content/columns/max-sharpe-vs-sp500.md` を作成。frontmatterと本文に以下を含める。

- title: `"最大シャープレシオはS&P500を選ばない：実データで見る効率的な配分"`
- date: `"2026-12-05"`
- description: `"S&P500が高評価でも、全資産から最大シャープレシオを求めると全く別の配分になります。実データでその理由を解説します。"`
- 本文: 最大シャープ配分は **VWOB 96.56% + BTC 3.44%**、シャープ **0.856**。SPY単体は **0.457**。VWOB単体0.759、BTC単体0.526。比較表（配分・期待リターン・リスク・シャープ）を記載。最後にシミュレーターで試すよう促す。

- [ ] **Step 4: `page.tsx` にslug→variantマップを追加**

```ts
"max-sharpe-vs-sp500": { variant: "sharpe", tickers: ["SPY", "VWOB", "BTC"] },
```

- [ ] **Step 5: テストとビルドを実行**

Run: `cd frontend && npm test && npx tsc --noEmit && npm run build`
Expected: PASS

- [ ] **Step 6: コミット**

```bash
git add frontend/content/columns/max-sharpe-vs-sp500.md frontend/src/app/columns/[slug]/page.tsx frontend/tests/columns.test.ts docs/superpowers/specs/2026-12-05-max-sharpe-vs-sp500-design.md docs/superpowers/plans/2026-12-05-max-sharpe-vs-sp500.md
git commit -m "feat: add max sharpe vs sp500 column"
```