# 資産追加（VT, VYM, BND, BTC）とIEMG誤表記修正 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `market-data.json` に VYM, VT, BND, BTC を追加し（10→14アセット）、IEMGの名称バグを修正し、デフォルト設定・配色・検証テストを整合させる。

**Architecture:** 静的マスターデータ `market-data.json` を14資産および14×14相関行列へ拡張。`defaults.ts` の `PALETTE`（14色）と `DEFAULT_WEIGHTS`（合計100%）を更新。単体テストでデータ整合性・合計比率・相関行列正方性を自動検証。

**Tech Stack:** TypeScript, Next.js, Vitest, JSON

**Spec:** `docs/superpowers/specs/2026-11-18-add-assets-and-fix-iemg-design.md`

## Global Constraints
- `market-data.json` のアセット順序と相関行列の行・列の順序は厳密に1対1対応すること。
- 相関行列の対角成分は全て 1.0、非対角成分は対称（`corr[i][j] === corr[j][i]`）かつ -1.0 〜 1.0 の範囲であること。
- `DEFAULT_WEIGHTS` の要素数はアセット数（14）と一致し、合計がちょうど 100 になること。
- `PALETTE` の要素数は 14 以上であること。

## Review Focus
1. `IEMG` の表示名が「新興国債券」から「新興国株式インデックス」に変更され、ティッカー `IEMG` と整合していること。
2. 相関行列が 14×14 の対称行列で NaN や undefined がないこと。
3. `DEFAULT_WEIGHTS` の合計がちょうど 100% であること。
4. `PALETTE` のインデックス参照で色未定義（undefined）が発生しないこと。
5. Next.js のビルド（`npm run build`）が型エラーなく通ること。

---

### Task 1: テスト修正とデータ整合性検証テストの作成

**Files:**
- Create: `frontend/tests/market-data-integrity.test.ts`
- Modify: `frontend/tests/market-data.test.js`

**Interfaces:**
- Consumes: `frontend/src/lib/market-data.json`, `frontend/src/lib/defaults.ts`
- Produces: Vitest 実行可能な市場データ整合性テスト

- [ ] **Step 1: 既存テストのエラー（vitest import 漏れ）を修正**
`frontend/tests/market-data.test.js` に `import { describe, test, expect } from "vitest";` を追加。

- [ ] **Step 2: 14アセット整合性検証テストを作成**
`frontend/tests/market-data-integrity.test.ts` を作成し、以下を検証するテストを記述：
  - アセット数が 14 であること
  - `IEMG` の名前が「新興国株式インデックス」であること
  - 新規アセット（VYM, VT, BND, BTC）が存在すること
  - `correlation` が 14×14 で対称・対角が 1.0 であること
  - `DEFAULT_WEIGHTS` の合計が 100 で要素数が 14 であること
  - `PALETTE` の要素数が 14 以上であること

- [ ] **Step 3: テストを実行して期待通り FAIL することを確認**
Run: `npx vitest run tests/market-data-integrity.test.ts` in `frontend/`
Expected: FAIL (現在は10アセットのため)

- [ ] **Step 4: コミット**
```bash
git add frontend/tests/
git commit -m "test: add market data integrity test for 14 assets"
```

---

### Task 2: `market-data.json` の更新（IEMG修正 & 4資産追加 & 14×14相関行列）

**Files:**
- Modify: `frontend/src/lib/market-data.json`

**Interfaces:**
- Consumes: `docs/superpowers/specs/2026-11-18-add-assets-and-fix-iemg-design.md`
- Produces: 14アセットおよび 14×14 相関行列データ

- [ ] **Step 1: IEMG の名称修正**
`name: "新興国債券インデックス"` を `name: "新興国株式インデックス"` に更新。

- [ ] **Step 2: VYM, VT, BND, BTC を `assets` 配列に追加**
設計書で定めた各アセットのパラメータ（expectedReturn, volatility, expenseRatio, yield など）を追加。

- [ ] **Step 3: `correlation` 行列を 14×14 に拡張**
既存10資産の相関を維持しつつ、VYM, VT, BND, BTC との相関係数を反映した 14×14 の完全対称行列に更新。

- [ ] **Step 4: `provenance.tickers` に新規ティッカーを追加**

- [ ] **Step 5: テスト実行（データ部分のパス確認）**
Run: `npx vitest run tests/market-data-integrity.test.ts` in `frontend/`
Expected: assets/correlation の検証は PASS（defaults 未更新のため weights/palette は FAIL）

- [ ] **Step 6: コミット**
```bash
git add frontend/src/lib/market-data.json
git commit -m "feat(data): add VYM, VT, BND, BTC and fix IEMG label"
```

---

### Task 3: `defaults.ts` の更新（PALETTE 拡張 & DEFAULT_WEIGHTS 再配分）

**Files:**
- Modify: `frontend/src/lib/defaults.ts`

**Interfaces:**
- Consumes: `market-data.json`
- Produces: 14色パレットおよび14アセット用初期ウェイト（合計100）

- [ ] **Step 1: `PALETTE` 配列を 14 色に拡張**
現在の 10 色に 4 色（例: `#84cc16`, `#06b6d4`, `#f43f5e`, `#8b5cf6` 等の区別しやすい色）を追加。

- [ ] **Step 2: `DEFAULT_WEIGHTS` を 14 アセット（合計 100）に更新**
`[15, 10, 5, 0, 0, 5, 5, 10, 5, 5, 10, 15, 10, 5]` に設定。

- [ ] **Step 3: 全テスト実行**
Run: `npx vitest run` in `frontend/`
Expected: 全テスト PASS

- [ ] **Step 4: Next.js ビルド確認**
Run: `npm run build` in `frontend/`
Expected: 型チェック及び静的ビルドが正常完了すること。

- [ ] **Step 5: コミット**
```bash
git add frontend/src/lib/defaults.ts
git commit -m "feat(ui): expand palette to 14 colors and update default weights"
```
