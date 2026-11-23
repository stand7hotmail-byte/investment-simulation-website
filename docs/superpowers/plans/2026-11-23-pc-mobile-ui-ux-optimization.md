# PC・モバイル最適化 UI/UX 改善 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** デスクトップ（PC）で入力とシミュレーション結果を並行して確認できる2カラム・スプリットビューを導入し、相関行列の開閉・主要メトリクス固定表示・モバイルでのタブ/縦積みリフローを整理して、PC・モバイル双方での操作性と一覧性を最大化する。

**Architecture:** 
- `Home` 画面（`page.tsx`）およびレイアウトコンポーネントを、PC（`>= 1024px`）では「左：設定・入力パネル」「右：結果・グラフパネル」の2カラム・レスポンシブグリッドへ再構成。
- 相関行列など詳細設定は折りたたみ可能なディテール・セクション化。
- モバイル（`< 1024px`）では上部にタブ切り替え（「条件・配分」「結果・グラフ」「免責・データ」）または直感的な階層スクロールを適用。
- スタイルは `globals.css` を整理し、無駄な装飾を排した高コントラスト・機能的UIを構築。

**Tech Stack:** Next.js (App Router), React 19, Recharts, TypeScript, Vitest

**Spec:** ユーザー要望「おまかせで進めて。ただし、モバイルとPCでそれぞれ最適化したい。最初はPCで操作する場合で進めて。」に基づくUI/UX刷新仕様。

## Global Constraints
- 既存のシミュレーション計算ロジック（`useSimulation.ts`, `api.ts`, `defaults.ts`）の壊れない完全互換を維持する。
- 外部CSSフレームワーク（Tailwind等）を無理に新規導入せず、既存のクリーンなバニラCSSアーキテクチャ（`globals.css`）を拡張して最小限の差分で実現する。
- アンチスロップUI基準の遵守：コントラスト比4.5:1以上（WCAG AA）、タップ領域44px以上、意味のない装飾・青紫グラデーション・ガラスモーフィズムの排除。

## Review Focus
- PC表示時（1024px以上）に左パネル（設定）を操作しながら右パネル（結果グラフ）が追従・視認できること。
- 画面幅を縮めたとき（768px以下/モバイル）に横崩れせず、タブや縦積みで快適に操作できること。
- 入力値（アセット重みや年数）の変更時に再計算と右パネルの再描画が滑らかに行われること。
- キーボード操作（Tab, Enter, Space）で各フォームや折りたたみコントロールが操作できること。
- 既存のテストスイート（vitest）がすべて通過すること。

---

### Task 1: レスポンシブ2カラム用レイアウトCSSの設計と更新

**Files:**
- Modify: `frontend/src/app/globals.css`

**Interfaces:**
- Consumes: 既存のCSSクラス（`.page`, `.card`, `.stat-grid` など）
- Produces: `.app-layout`, `.panel-input`, `.panel-output`, `.view-tabs`, `.collapsible` 等のPC/モバイル対応スタイル

- [ ] **Step 1: globals.css にスプリットレイアウトとレスポンシブスタイルを定義**
  PC画面（`@media (min-width: 1024px)`）での2カラム配置（左420px固定または40%:60%のグリッド、Stickyサイドバー）、モバイル画面での折りたたみ・タブ切り替え用CSSを追加。
- [ ] **Step 2: 既存のフォント・コントラスト・入力コントロールのアクセシビリティ改善**
  入力欄のタップ領域（最小44px）、フォーカスリング、見出し階層、コントラスト比（AA適合）を整える。
- [ ] **Step 3: ビルドおよびテストを実行してリグレッションがないことを確認**
  `npm run build` を実行してCSSエラー等がないことを確認。

---

### Task 2: 設定入力パネルのUI改善（AssetEditor, SimulationSettings, CorrelationMatrix）

**Files:**
- Modify: `frontend/src/components/AssetEditor.tsx`
- Modify: `frontend/src/components/CorrelationMatrix.tsx`
- Modify: `frontend/src/components/SimulationSettings.tsx`

**Interfaces:**
- Consumes: `Asset`, `SimSettings`, `CorrelationMatrixProps`
- Produces: 省スペースかつ直感的な入力UI（相関行列のアコーディオン化、設定入力のすっきりしたレイアウト）

- [ ] **Step 1: CorrelationMatrix に開閉（アコーディオン）機能を追加**
  デフォルトでは折りたたみ（「詳細設定: 相関行列を表示」）、ワンクリックで展開・編集可能にする。
- [ ] **Step 2: AssetEditor のテーブル・スライダ等の表示密度を最適化**
  PC左パネル内にすっきり収まるよう、余白を調整し数値入力の操作性を向上。
- [ ] **Step 3: SimulationSettings のフィールド配置を最適化**
  初期投資・毎月積立・年数・モンテカルロ回数を2列/1列で綺麗に収め、プリセット切り替えへの対応準備。
- [ ] **Step 4: ビルドおよびテストを実行**
  `npm test && npm run build` でコンパイル・動作を確認。

---

### Task 3: 結果パネル・サマリーのUI改善（PortfolioSummary, SimulationResults, Charts）

**Files:**
- Modify: `frontend/src/components/PortfolioSummary.tsx`
- Modify: `frontend/src/components/SimulationResults.tsx`
- Modify: `frontend/src/components/Charts.tsx`

**Interfaces:**
- Consumes: `PortfolioResponse`, `ProjectionResponse`, `MonteCarloResponse`
- Produces: PC右パネルに最適化されたメトリクスカード群とチャート表示

- [ ] **Step 1: PortfolioSummary のキーメトリクス表示を洗練**
  リターン・リスク・シャープレシオ・分散効果のカードを右パネル上部にすっきりと配置。
- [ ] **Step 2: SimulationResults のタブ切り替えまたはカード配置を最適化**
  「推移予測（確定）」「モンテカルロ分析」「リスク・リターン（効率的フロンティア）」「資産分布」のビュー構成を整理。
- [ ] **Step 3: Charts のレスポンシブSVGサイズとツールチップの改善**
  コンテナ幅に柔軟に追従し、左右パネル分割時でもグラフが見切れないように最適化。
- [ ] **Step 4: ビルドおよびテストを実行**
  `npm test && npm run build` で確認。

---

### Task 4: Home (page.tsx) の統合とPC/モバイル表示の切り替え

**Files:**
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: すべてのUIコンポーネント
- Produces: PC（2カラム並列）とモバイル（タブまたは直感的なスクロール）のシームレスな体験

- [ ] **Step 1: page.tsx を2カラムグリッド構造にリファクタリング**
  ヘッダー、左パネル（設定・実行）、右パネル（概要・結果）、フッター（免責・出典）に分割統合。
- [ ] **Step 2: モバイル用タブ（設定 / 結果 / 出典）の切り替えステートを組み込み**
  モバイル画面時のみ表示される切り替えバーを配置し、小さな画面でも迷わず切り替えられるようにする。
- [ ] **Step 3: 動作確認・ビルド・テスト**
  `npm test && npm run build` を実行。
