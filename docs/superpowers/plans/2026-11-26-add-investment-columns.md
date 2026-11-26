# 投資コラム記事5本と図解・表の実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 投資シミュレーションサイトに新規コラム記事5本（Markdown、専用SVG図解5点、比較表）を追加し、テストとビルドで検証する。

**Architecture:** Next.jsのコンテンツ層（`frontend/content/columns/`）にMarkdownファイルを配置し、静的画像（`frontend/public/images/`）にSVG図解を格納。`src/lib/columns.ts`経由で読み込まれる記事の整合性を検証するVitestテストを導入する。

**Tech Stack:** Next.js (App Router), TypeScript, Vitest, gray-matter, marked, SVG

**Spec:** `docs/superpowers/specs/2026-11-26-add-investment-columns-design.md`

## Global Constraints
- フロントマターには `title`, `date`, `description` を必須とする。
- 記事内で参照するSVG画像（`/images/<name>.svg`）は実体が存在しなければならない。
- すべてのSVGは `viewBox="0 0 800 500"`、Slate/Blue/Emerald/Red等の統一パレットを採用し、読みやすいフォントサイズにする。
- 各記事は客観的データ、比較表、シミュレーター連携を含む構成とする。

## Review Focus
- 記事のfrontmatterパース失敗: gray-matterが空タイトルや不正なYAMLでエラーにならないこと
- 画像リンク切れ: Markdown内で指定された `/images/*.svg` が `frontend/public/images/` に確実に存在すること
- HTML変換エラー: markedによるMarkdownからHTMLへの変換が正常に完了すること
- 日付フォーマット: 一覧ページのソートが崩れないよう `YYYY-MM-DD` 形式で統一されていること
- サイトビルドの静的生成（SSG）が全コラムURLで正常に通ること

---

### Task 1: コラム整合性検証テストの作成

**Files:**
- Create: `frontend/tests/columns.test.ts`

**Interfaces:**
- Consumes: `getAllColumns()`, `getColumnBySlug()` from `frontend/src/lib/columns.ts`
- Produces: コラムのメタデータ、HTMLパース、参照SVGの存在を自動検証するテストスイート

- [ ] **Step 1: テストを作成**
  `frontend/tests/columns.test.ts` を作成し、全コラムが必須フィールド（title, date, description）を持ち、slugで個別取得可能で、参照画像が `frontend/public` 内に実在することを検証するテストを書く。
- [ ] **Step 2: テストを実行して現状の6記事で通過することを確認**
  Run: `cd frontend && npm test -- tests/columns.test.ts`
  Expected: PASS（既存6記事に対する検証）
- [ ] **Step 3: コミット**
  `git add frontend/tests/columns.test.ts && git commit -m "test: add column integrity test"`

---

### Task 2: 専用SVG図解5点の作成

**Files:**
- Create: `frontend/public/images/rebalancing-concept.svg`
- Create: `frontend/public/images/sharpe-ratio-concept.svg`
- Create: `frontend/public/images/drawdown-recovery.svg`
- Create: `frontend/public/images/all-country-vs-sp500.svg`
- Create: `frontend/public/images/gold-diversification-effect.svg`

**Interfaces:**
- Consumes: なし
- Produces: 記事から参照される5点のSVG画像（`viewBox="0 0 800 500"`）

- [ ] **Step 1: 5点のSVGファイルを作成**
  1. `rebalancing-concept.svg`: 資産配分の歪み（株高で配分偏向）とリバランスによる修正を左右対比で図解。
  2. `sharpe-ratio-concept.svg`: 横軸リスク・縦軸リターンでの傾き（シャープレシオ）の違いを図解。
  3. `drawdown-recovery.svg`: 暴落時の急落から底打ち、回復フェーズへの軌跡を図解。
  4. `all-country-vs-sp500.svg`: 全世界株の地域分散構成比と、S&P500の集中度の違いを図解。
  5. `gold-diversification-effect.svg`: 株安局面で金がクッションとなる資産推移を図解。
- [ ] **Step 2: 各SVGが構文的に有効であること（閉タグ・viewBox）を確認**
- [ ] **Step 3: コミット**
  `git add frontend/public/images/*.svg && git commit -m "feat: add 5 SVG diagrams for new columns"`

---

### Task 3: コラム記事1 & 2の作成（リバランス、シャープレシオ）

**Files:**
- Create: `frontend/content/columns/rebalancing-benefits.md`
- Create: `frontend/content/columns/sharpe-ratio-basics.md`

**Interfaces:**
- Consumes: `rebalancing-concept.svg`, `sharpe-ratio-concept.svg`
- Produces: 2つの新規Markdownコラム

- [ ] **Step 1: `rebalancing-benefits.md` を作成**
  - フロントマター: title, date, description
  - リバランスあり vs 放置の比較表
  - 画像埋め込み: `![リバランスの概念](/images/rebalancing-concept.svg)`
  - シミュレーターへの導線
- [ ] **Step 2: `sharpe-ratio-basics.md` を作成**
  - フロントマター: title, date, description
  - リターンとリスクが異なる投資信託AとBのシャープレシオ比較表
  - 画像埋め込み: `![シャープレシオの考え方](/images/sharpe-ratio-concept.svg)`
  - シミュレーター画面での活用法
- [ ] **Step 3: コミット**
  `git add frontend/content/columns/rebalancing-benefits.md frontend/content/columns/sharpe-ratio-basics.md && git commit -m "feat: add rebalancing and sharpe-ratio column articles"`

---

### Task 4: コラム記事3, 4, 5の作成（ドローダウン、オルカンvsS&P500、ゴールド）

**Files:**
- Create: `frontend/content/columns/max-drawdown-and-risk.md`
- Create: `frontend/content/columns/all-country-vs-sp500.md`
- Create: `frontend/content/columns/gold-in-portfolio.md`

**Interfaces:**
- Consumes: `drawdown-recovery.svg`, `all-country-vs-sp500.svg`, `gold-diversification-effect.svg`
- Produces: 3つの新規Markdownコラム

- [ ] **Step 1: `max-drawdown-and-risk.md` を作成**
  - フロントマター、過去ショック時（ITバブル、リーマン、コロナ、2022年利上げ）の下落率・回復期間比較表、SVG図解埋め込み
- [ ] **Step 2: `all-country-vs-sp500.md` を作成**
  - フロントマター、全世界株式（ACWI）とS&P500の項目別比較表、SVG図解埋め込み
- [ ] **Step 3: `gold-in-portfolio.md` を作成**
  - フロントマター、株式100% vs 株式90%+金10%の比較表、SVG図解埋め込み
- [ ] **Step 4: コミット**
  `git add frontend/content/columns/max-drawdown-and-risk.md frontend/content/columns/all-country-vs-sp500.md frontend/content/columns/gold-in-portfolio.md && git commit -m "feat: add drawdown, all-country vs sp500, and gold column articles"`

---

### Task 5: 統合検証とビルドテスト

**Files:**
- Test: `frontend/tests/columns.test.ts`

- [ ] **Step 1: 全テストを実行し、11記事すべての整合性を確認**
  Run: `cd frontend && npm test`
  Expected: PASS
- [ ] **Step 2: Next.jsのビルドを実行し、全ページのSSG生成を確認**
  Run: `cd frontend && npm run build`
  Expected: ビルド成功（`/columns` および全スラッグの個別ページが生成される）
- [ ] **Step 3: 変更状態を確認して完了**
