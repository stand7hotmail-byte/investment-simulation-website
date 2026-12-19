# 設計仕様書: 積立条件と取り崩し条件の分離および取り崩し専用パラメータの導入

## 1. 概要
シミュレーション設定において、「積立」と「取り崩し」の前提条件入力欄をそれぞれ独立したセクションに分離する。
また、取り崩しシミュレーション専用の「初期取り崩し資産」および「取崩期間」を設定できるようにし、「取り崩し開始月」入力欄を廃止する。

## 2. 目的・背景
- 従来のUIでは積立と取り崩しの条件が1つのカードに混在しており、共通の「初期投資額」や「期間」が使われていた。
- デフォルトで毎月の取り崩し額が0円だったため、取り崩し結果グラフが将来資産（積立）グラフと見た目上ほぼ同じ右肩上がりになっていた。
- リタイアメント時の取り崩しシミュレーションとしては、「まとまった資産（例: 2,000万円）から毎月一定額（例: 10万円）を取り崩す」という現実的なシナリオを独立して設定できる方が直感的かつ使いやすい。

## 3. UI設計

### 3.1 「3. 積立シミュレーション条件」カード
- 初期投資額（円）: デフォルト 1,000,000円
- 毎月の積立額（円）: デフォルト 50,000円
- 積立期間（年）: デフォルト 30年
- モンテカルロ試行回数: デフォルト 2,000回
- 投資配分戦略（自動最適化）プルダウン
- クイック選択行:
  - 積立額: 0円 / 3万円 / 5万円 / 10万円 / 20万円
  - 積立期間: 10年 / 20年 / 30年 / 40年

### 3.2 「4. 取り崩しシミュレーション条件」カード
- 初期取り崩し資産（円）: デフォルト 20,000,000円（2,000万円）
- 毎月の取り崩し額（円）: デフォルト 100,000円（10万円）
- 取崩期間（年）: デフォルト 25年
- 「取り崩し開始月」入力欄は削除（常に 1 ヶ月目から取り崩し開始）
- クイック選択行:
  - 取崩額: 0円 / 5万円 / 10万円 / 15万円 / 20万円
  - 取崩期間: 15年 / 20年 / 25年 / 30年

## 4. データ構造と連携設計

### 4.1 フロントエンド型定義
```typescript
export interface SimSettings {
  initialInvestment: number;
  monthlyContribution: number;
  years: number;
  simulations: number;
  strategyId?: string;
  // 取り崩し専用
  withdrawalInitialAsset: number;
  monthlyWithdrawal: number;
  withdrawalYears: number;
}
```

### 4.2 API呼び出しマッピング (`useSimulation.ts`)
- 積立（`portfolio`, `projection`, `monteCarlo`）:
  - `initialInvestment`: `settings.initialInvestment`
  - `monthlyContribution`: `settings.monthlyContribution`
  - `years`: `settings.years`
- 取り崩し（`withdrawal`）:
  - `initialInvestment`: `settings.withdrawalInitialAsset`
  - `monthlyContribution`: 0
  - `monthlyWithdrawal`: `settings.monthlyWithdrawal`
  - `withdrawalStartMonth`: 1
  - `years`: `settings.withdrawalYears`
  - `simulations`: `settings.simulations`

## 5. テスト計画
- `frontend/tests/simulation-settings.test.tsx`:
  - 積立条件と取り崩し条件の入力欄がそれぞれレンダリングされること
  - クイック選択ボタンが正しく値を反映すること
- `frontend/tests/use-simulation.test.ts`（または既存テストの更新）:
  - 取り崩しAPI呼び出し時に `withdrawalInitialAsset` と `withdrawalYears`、開始月1が正しく渡されること
- 全体ビルドおよび Vitest パス
