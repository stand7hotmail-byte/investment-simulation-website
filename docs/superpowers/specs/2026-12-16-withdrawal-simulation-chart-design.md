# 取り崩しシミュレーション グラフ表示 設計書

## 目的
現在、将来資産シミュレーション（積立フェーズ）では年次推移ファンチャート（理論値＋モンテカルロ5%/50%/95%）が表示されているが、取り崩しシミュレーションでは統計サマリーの数値表示のみにとどまっている。
将来資産シミュレーションと同様に、取り崩し期間中の残高推移を可視化するグラフを提供し、資産枯渇リスクや残高の振れ幅を直感的に把握できるようにする。

## ゴール
1. バックエンドの `withdrawal_monte_carlo` で年次の確定理論残高（`theory_balance`）およびモンテカルロ確率帯（`bands`: p5, p25, p50, p75, p95）を計算・返却する。
2. フロントエンドの型定義（`WithdrawalResponse`）を更新する。
3. Recharts を用いた `WithdrawalSimulationChart` コンポーネントを実装する。
4. `SimulationResults.tsx` の取り崩しセクションにグラフを組み込む。

## 非ゴール・アンチゴール
- 月次単位（全360点など）の膨大なデータ送信（将来シミュレーション同様、年次1点単位で十分）。
- 無意味な装飾や重いアニメーションの追加。
- 既存の将来資産シミュレーションのAPIインターフェース変更。

## アプローチ
- **採用案（確定）**: 将来資産シミュレーション（`FutureSimulationChart`）と同形式の年次残高推移グラフ。
  - X軸: 経過年数（0年〜N年）
  - Y軸: 残高（円）
  - ライン:
    - 理論残高（期待リターン想定の複利＋毎月取り崩し）: 青実線
    - 楽観 95%: 緑破線
    - 中央値 50%: 紫破線
    - 悲観 5%: 赤破線
    - 枯渇ライン: 0円基準線

## 詳細仕様
### バックエンド (`backend/simulation.py`, `backend/models.py`)
- `withdrawal_monte_carlo`:
  - シミュレーションループ中に各年末（12ヶ月ごと）の残高をスナップショット保存（枯渇した場合は 0.0 にクリップ）。
  - 各年（0..years）の p5, p25, p50, p75, p95 を計算。
  - 確定的な理論推移（`theory_balance`）を計算（各月 `balance = max(0, balance * (1 + drift) - monthly_withdrawal)`）。
  - レスポンスに `years: list[int]`, `bands: dict`, `theory_balance: list[float]` を含める。

### フロントエンド (`frontend/src/`)
- `src/lib/types.ts`:
  - `WithdrawalResponse` に `bands: Record<"p5" | "p25" | "p50" | "p75" | "p95", number[]>`, `theory_balance: number[]` を追加。
- `src/lib/chartData.ts`:
  - `buildWithdrawalRows(withdrawal: WithdrawalResponse)` を追加。
- `src/components/Charts.tsx`:
  - `WithdrawalSimulationChart` を追加。
- `src/components/SimulationResults.tsx`:
  - `showWithdrawal` 時に `WithdrawalSimulationChart` を表示。
