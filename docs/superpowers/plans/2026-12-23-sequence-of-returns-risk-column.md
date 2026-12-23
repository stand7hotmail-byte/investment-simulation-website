# 退職後の取り崩しとリターン順序リスク コラム追加 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 退職後の「リターン順序リスク（Sequence of Returns Risk）」と4%ルール、および高リターン資産（S&P500）vs 低ボラ資産（最大シャープ5資産分散）の取り崩し耐性を実データで解説する新規コラムと可視化SVGを追加する。

**Architecture:** `frontend/content/columns/sequence-of-returns-risk.md` にMarkdownコラムを配置し、`frontend/public/images/sequence-of-returns-risk.svg` にモンテカルロ残高推移比較図を格納。`frontend/tests/columns.test.ts` の期待スラッグ一覧を更新してテストとSSGビルドで品質を担保する。

**Tech Stack:** Next.js (App Router), TypeScript, Markdown (gray-matter, marked), SVG, Vitest

**Spec:** `docs/superpowers/specs/2026-12-23-sequence-of-returns-risk-design.md`

## Global Constraints

- 日付は `2026-12-23`。
- 新規スラッグ名は `sequence-of-returns-risk`。
- 画像参照パスは `/images/sequence-of-returns-risk.svg` で `frontend/public/images/sequence-of-returns-risk.svg` と完全一致させる。
- 当サイトの実データ数値（SPY: 期待8.8%, σ17.5% / 最大シャープ配分: 期待7.55%, σ9.15%）と整合させる。
- 既存のテストスイート（`npm test`）およびビルド（`npm run build`）をパスさせる。

## Review Focus

1. **メタデータ整合性**: `title`, `date`, `description` が gray-matter でパース可能であり空でないこと。
2. **画像存在性**: Markdown 本文内で参照する画像 `/images/sequence-of-returns-risk.svg` が `frontend/public/images/` に実在すること。
3. **HTMLレンダリング**: marked による HTML パースがエラーなく完了すること。
4. **内部リンクの妥当性**: 既存コラム（`/columns/max-sharpe-vs-sp500` 等）やシミュレーターへのリンクが機能すること。
5. **SSG生成**: `generateStaticParams` で当該スラッグが収集され、静的HTMLが正常に出力されること。

---

### Task 1: テストに新規コラムの検証を追加（TDD: Red）

**Files:**
- Modify: `frontend/tests/columns.test.ts`

**Interfaces:**
- Consumes: `getAllColumns()` in `frontend/src/lib/columns.ts`
- Produces: 更新された `expectedNewSlugs` テストケース

- [ ] **Step 1: Write the failing test**

`frontend/tests/columns.test.ts` の `expectedNewSlugs` 配列に `"sequence-of-returns-risk"` を追加する。

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/columns.test.ts` (in `frontend/`)
Expected: FAIL with `expected [ ... ] to contain 'sequence-of-returns-risk'`

- [ ] **Step 3: Commit test change**

```bash
git add frontend/tests/columns.test.ts
git commit -m "test: add sequence-of-returns-risk to expected columns test"
```

---

### Task 2: 取り崩しシミュレーション比較SVGの作成

**Files:**
- Create: `frontend/public/images/sequence-of-returns-risk.svg`

**Interfaces:**
- Consumes: なし
- Produces: 800x440 のSVGグラフィック（S&P500 vs 最大シャープ配分の取り崩しモンテカルロ残高推移・枯渇リスク比較）

- [ ] **Step 1: Generate & Create the SVG file**

初期100（1億円換算）・毎年4%（400万円）を25年間取り崩すシナリオのモンテカルロ推移をプロットした `frontend/public/images/sequence-of-returns-risk.svg` を作成する。
- X軸: 0〜25年
- Y軸: 資産残高（0〜200）
- S&P500（赤線・赤破線・赤帯）: ボラティリティ17.5%による大幅なブレ、p5で20年前後に枯渇
- 最大シャープ（青線・青破線・青帯）: ボラティリティ9.15%により下落耐性が高く、p5でも残高を維持
- 凡例および枯渇ライン（0ライン）を明示

- [ ] **Step 2: Verify SVG structure**

SVGタグが整形式（well-formed XML）であり、指定のビューボックス（800x440）を持っていることを確認。

- [ ] **Step 3: Commit SVG**

```bash
git add frontend/public/images/sequence-of-returns-risk.svg
git commit -m "assets: add sequence of returns risk monte carlo svg"
```

---

### Task 3: 新規コラム記事Markdownの作成（TDD: Green）

**Files:**
- Create: `frontend/content/columns/sequence-of-returns-risk.md`

**Interfaces:**
- Consumes: `frontend/public/images/sequence-of-returns-risk.svg`
- Produces: gray-matter frontmatter 付きの Markdown 記事

- [ ] **Step 1: Create `sequence-of-returns-risk.md`**

以下の構成で記事を作成：
- Frontmatter:
  ```yaml
  ---
  title: "退職後の取り崩しで起きる「リターン順序リスク」：4%ルールの落とし穴と最大シャープ配分の実力"
  date: "2026-12-23"
  description: "資産形成期には有利だった高リターン・高ボラティリティ資産が、取り崩し期には「安値売却の罠」に変わる理由と、最大シャープレシオ配分が資産寿命を伸ばす科学的根拠を実データで解説。"
  ---
  ```
- セクション構成:
  1. 結論：平均リターンが同じでも「初期の下落」で資産寿命は半減する
  2. ドルコスト平均法の逆回転（取り崩し期の残酷な数学）
  3. 4%ルールの検証：S&P500（SPY） vs 最大シャープ5資産分散
     - 比較表（期待リターン、ボラティリティ、10年後/25年後枯渇リスク、残高中央値）
  4. SVG画像（`/images/sequence-of-returns-risk.svg`）とグラフ解説
  5. なぜ最大シャープ配分（低ボラティリティ）が取り崩しで圧勝するのか
  6. 退職後の実践的防衛策（キャッシュバッファ法とクッション資産売却）
  7. 取り崩しシミュレーターで自分のプランを検証する動線

- [ ] **Step 2: Run test to verify it passes**

Run: `npx vitest run tests/columns.test.ts` (in `frontend/`)
Expected: PASS

- [ ] **Step 3: Commit column article**

```bash
git add frontend/content/columns/sequence-of-returns-risk.md
git commit -m "content: add sequence of returns risk column"
```

---

### Task 4: ビルド・全体の回帰テスト検証

**Files:**
- Verify: 全体

- [ ] **Step 1: Run all frontend tests**

Run: `npm test` (in `frontend/`)
Expected: All tests pass

- [ ] **Step 2: Run frontend production build**

Run: `npm run build` (in `frontend/`)
Expected: Build succeeds, SSG page `/columns/sequence-of-returns-risk` successfully generated

- [ ] **Step 3: Final Git status check**

Check clean working tree.
