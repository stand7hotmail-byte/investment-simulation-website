# 積立・取り崩し条件分離および専用パラメータ設定 実装計画書

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 積立シミュレーション条件と取り崩しシミュレーション条件の入力欄をUI上で分離し、取り崩し専用の「初期取り崩し資産」「取崩期間」を追加し「取り崩し開始月」を削除する。

**Architecture:** `SimSettings` 型を拡張して取り崩し専用フィールドを持たせ、`useSimulation.ts` で積立APIと取り崩しAPIへそれぞれの設定値を振り分ける。`SimulationSettings.tsx` をセクション3（積立）とセクション4（取り崩し）の2つのカードに分割・整理する。

**Tech Stack:** Next.js (React), TypeScript, Vitest, Testing Library

**Spec:** `docs/superpowers/specs/2026-12-16-separate-withdrawal-settings-design.md`

## Global Constraints
- 既存の積立シミュレーション計算結果やUIの使いやすさを維持する。
- 余計な依存パッケージを追加せず、既存コンポーネント（`CommaNumberInput` 等）を再利用する。
- すべてのテスト（`npm test`）およびビルド（`npm run build`）をパスすること。

## Review Focus
- 取り崩しAPI呼び出し時に、積立額が 0、開始月が 1 として渡されていること
- 初期取り崩し資産や取崩期間の変更が即座に状態管理および再計算に反映されること
- クイック選択ボタンが積立用と取り崩し用で混同せず正しく動作すること

---

### Task 1: 型定義と `useSimulation.ts` の更新

**Files:**
- Modify: `frontend/src/components/SimulationSettings.tsx:8-25` (SimSettings インターフェース)
- Modify: `frontend/src/hooks/useSimulation.ts:9-16, 115-135`
- Test: `frontend/tests/simulation-hooks.test.ts` (または新規テスト)

**Interfaces:**
- Consumes: `SimSettings`
- Produces: 更新された `DEFAULT_SETTINGS` と `useSimulation` の API 連携ロジック

- [ ] **Step 1: テストを作成**
  `frontend/tests/simulation-settings-type.test.ts` を作成し、デフォルト設定値（`withdrawalInitialAsset`: 20,000,000, `monthlyWithdrawal`: 100,000, `withdrawalYears`: 25）を検証するテストを記述。

- [ ] **Step 2: テストを実行して FAIL を確認**
  `npm --prefix frontend test -- tests/simulation-settings-type.test.ts`

- [ ] **Step 3: `SimulationSettings.tsx` と `useSimulation.ts` の型とデフォルト値を実装**
  - `SimSettings` に `withdrawalInitialAsset`, `withdrawalYears` を追加、`withdrawalStartMonth` を削除。
  - `DEFAULT_SETTINGS` を更新。
  - `run` 関数で `api.withdrawal` に `initialInvestment: settings.withdrawalInitialAsset`, `years: settings.withdrawalYears`, `monthlyContribution: 0`, `withdrawalStartMonth: 1` を渡すよう更新。

- [ ] **Step 4: テストを実行して PASS を確認**
  `npm --prefix frontend test -- tests/simulation-settings-type.test.ts`

- [ ] **Step 5: コミット**
  `git add frontend/src/components/SimulationSettings.tsx frontend/src/hooks/useSimulation.ts frontend/tests/simulation-settings-type.test.ts`
  `git commit -m "feat(settings): add separate withdrawal parameters to SimSettings and useSimulation"`

---

### Task 2: UIコンポーネント `SimulationSettings.tsx` の分割とレイアウト更新

**Files:**
- Modify: `frontend/src/components/SimulationSettings.tsx`
- Test: `frontend/tests/simulation-settings-ui.test.tsx`

**Interfaces:**
- Consumes: Task 1 の `SimSettings`
- Produces: 「3. 積立シミュレーション条件」および「4. 取り崩しシミュレーション条件」のカード

- [ ] **Step 1: UIテストを作成**
  `frontend/tests/simulation-settings-ui.test.tsx` を作成し、セクション見出し「3. 積立シミュレーション条件」「4. 取り崩しシミュレーション条件」が存在し、初期取り崩し資産入力欄や取崩期間入力欄が存在することを検証。

- [ ] **Step 2: テストを実行して FAIL を確認**
  `npm --prefix frontend test -- tests/simulation-settings-ui.test.tsx`

- [ ] **Step 3: `SimulationSettings.tsx` を更新**
  - カードを2つに分割（セクション3: 積立条件、セクション4: 取り崩し条件）
  - セクション3: 初期投資額、毎月の積立額、積立期間（年）、モンテカルロ回数、投資配分戦略、クイック選択（積立額・積立期間）
  - セクション4: 初期取り崩し資産（円）、毎月の取り崩し額（円）、取崩期間（年）、クイック選択（取崩額・取崩期間）
  - 取り崩し開始月の入力欄を削除

- [ ] **Step 4: テストを実行して PASS を確認**
  `npm --prefix frontend test -- tests/simulation-settings-ui.test.tsx`

- [ ] **Step 5: コミット**
  `git add frontend/src/components/SimulationSettings.tsx frontend/tests/simulation-settings-ui.test.tsx`
  `git commit -m "feat(ui): separate accumulation and withdrawal simulation conditions"`

---

### Task 3: 全体検証とビルド確認

**Files:**
- Test: 全体テスト実行、`npm run build`

- [ ] **Step 1: 全テスト実行**
  `npm --prefix frontend test`

- [ ] **Step 2: プロダクションビルド実行**
  `npm --prefix frontend run build`

- [ ] **Step 3: コミットおよびプッシュ準備**
