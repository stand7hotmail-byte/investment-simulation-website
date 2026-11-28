# REIT・債券コラム4本 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** REIT・債券の有用性を検証する新規コラム4本（Markdown）と専用SVG図解3点を追加し、テスト・ビルドで検証する。

**Architecture:** `frontend/content/columns/` にMarkdown4本、`frontend/public/images/` にSVG3点を追加。既存の `frontend/tests/columns.test.ts` が全記事の整合性と参照画像の実在を自動検証する。

**Tech Stack:** Next.js (App Router), TypeScript, Vitest, gray-matter, marked, SVG

**Spec:** `docs/superpowers/specs/2026-11-28-add-reit-bond-columns-design.md`

## Global Constraints
- frontmatterは `title`, `date: "2026-11-28"`, `description` を必須。
- 参照SVG（`/images/<name>.svg`）は実体を作成。参照しない記事は画像なしで可。
- SVGは `viewBox="0 0 800 500"`、既存パレット（Slate/Blue/Emerald/Red/Amber）準拠。
- 数値は `market-data.json` の実データ（VNQ/VNQI/IEF/VWOB/SPY/GLD）に基づく。

## Review Focus
- frontmatterパース失敗: gray-matterが空titleでエラーにならないこと
- 画像リンク切れ: Markdownが参照する `/images/*.svg` が実在すること
- HTML変換エラー: marked変換が正常完了すること
- 日付フォーマット: `2026-11-28` 形式で一覧ソートが崩れないこと
- SSG: 全コラムURLがビルドで静的生成されること

---

### Task 1: 専用SVG図解3点の作成

**Files:**
- Create: `frontend/public/images/reit-dividend-yield.svg`
- Create: `frontend/public/images/bond-stock-negative-corr.svg`
- Create: `frontend/public/images/bond-duration-concept.svg`

**Interfaces:**
- Consumes: なし
- Produces: 記事から参照される3点のSVG（`viewBox="0 0 800 500"`）

- [ ] **Step 1: 3点のSVGを作成**
  1. `reit-dividend-yield.svg`: 左に高配当利回り（REIT 3.8〜5.1% vs SPY 0.99%）の棒グラフ、右に「株と高相関で暴落時に一緒に下がる」二面性を図解。
  2. `bond-stock-negative-corr.svg`: 株安局面で債券が下支えする逆相関の推移。金利急上昇局面（2022年）は例外で同時下落する注記付き。
  3. `bond-duration-concept.svg`: 横軸=金利、縦軸=債券価格の右下がりカーブ。短期債（緩やか）と長期債（急）の感応度差。
- [ ] **Step 2: 各SVGのviewBoxと閉タグを確認**
- [ ] **Step 3: コミット**
  `git add frontend/public/images/reit-dividend-yield.svg frontend/public/images/bond-stock-negative-corr.svg frontend/public/images/bond-duration-concept.svg && git commit -m "feat: add 3 SVG diagrams for reit and bond columns"`

---

### Task 2: REITコラム2本の作成

**Files:**
- Create: `frontend/content/columns/reit-in-portfolio.md`
- Create: `frontend/content/columns/reit-vs-stock-bond.md`

**Interfaces:**
- Consumes: `reit-dividend-yield.svg`
- Produces: 2つのMarkdownコラム

- [ ] **Step 1: `reit-in-portfolio.md` を作成**
  - frontmatter（title/date=2026-11-28/description）
  - VNQ vs VNQI vs SPY の比較表（期待リターン・リスク・配当利回り）
  - 画像: `![REITの配当利回りと株価変動](/images/reit-dividend-yield.svg)`
  - 落とし穴（株高相関・金利上昇脆弱性）と最適比率5〜10%
- [ ] **Step 2: `reit-vs-stock-bond.md` を作成**
  - frontmatter
  - REIT・株式・債券の3軸比較表（リターン/リスク/配当/相関/最適比率）。画像参照なし。
  - シミュレーター導線
- [ ] **Step 3: コミット**
  `git add frontend/content/columns/reit-in-portfolio.md frontend/content/columns/reit-vs-stock-bond.md && git commit -m "feat: add reit column articles"`

---

### Task 3: 債券コラム2本の作成

**Files:**
- Create: `frontend/content/columns/bond-usefulness.md`
- Create: `frontend/content/columns/bond-duration-risk.md`

**Interfaces:**
- Consumes: `bond-stock-negative-corr.svg`, `bond-duration-concept.svg`
- Produces: 2つのMarkdownコラム

- [ ] **Step 1: `bond-usefulness.md` を作成**
  - frontmatter
  - 画像: `![株安時の債券逆相関](/images/bond-stock-negative-corr.svg)`
  - 株100% vs 株80%+債券20% vs 株60%+債券40% のドローダウン比較表
  - 2022年債券暴落（IEF -17%）の教訓とインカム再評価
- [ ] **Step 2: `bond-duration-risk.md` を作成**
  - frontmatter
  - 画像: `![デュレーションと金利感応度](/images/bond-duration-concept.svg)`
  - 短期債 vs 中期債 vs 長期債のデュレーション比較表
- [ ] **Step 3: コミット**
  `git add frontend/content/columns/bond-usefulness.md frontend/content/columns/bond-duration-risk.md && git commit -m "feat: add bond column articles"`

---

### Task 4: 統合検証とビルド

**Files:**
- Test: `frontend/tests/columns.test.ts`

- [ ] **Step 1: 全テスト実行（15記事の整合性確認）**
  Run: `cd frontend && npm test`
  Expected: PASS（19+テスト全通過）
- [ ] **Step 2: Next.jsビルドで全ページSSG生成確認**
  Run: `cd frontend && npm run build`
  Expected: ビルド成功、`/columns/[slug]` に15記事がSSG生成
- [ ] **Step 3: 変更状態確認して完了**