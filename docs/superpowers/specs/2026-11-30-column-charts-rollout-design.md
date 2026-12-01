# 設計ドキュメント: 全コラムへのデータ連動グラフ展開

## 目的・理由
`reit-in-portfolio` で実証したデータ連動グラフ（実データ `market-data.json` から動的生成）を、データが実在する全コラムへ展開する。グラフ種別はデータ特性に最適なものを選定。実データが存在しない概念（将来シミュレーション・積立累計・配分ドリフト・デュレーション）は捏造を避け、静的SVGを維持する。

## 対象マッピング（承認済み）
データ連動グラフ追加10本:
1. `risk-contribution` → 横棒（リスク寄与度・均等加重から試算、明記）
2. `efficient-frontier` → 散布図（全14資産 リスク×リターン）
3. `dividend-vs-growth` → 横棒（配当利回り比較）
4. `correlation-and-diversification` → ヒートマップ（相関行列14×14）
5. `sharpe-ratio-basics` → 横棒（シャープレシオ試算 (return−rf)/vol、明記）
6. `max-drawdown-and-risk` → 折れ線（過去1/3/5/10年リターン、代理と明記）
7. `all-country-vs-sp500` → 折れ線（VT vs SPY 過去リターン）
8. `gold-in-portfolio` → 横棒（金 vs 株 return/vol/相関）
9. `reit-vs-stock-bond` → レーダー（3資産×多指標）
10. `bond-usefulness` → 横棒（債券 vs 株 vol/return）

静的SVG維持4本（実データ無し・捏造回避）:
- `monte-carlo-simulation`, `dollar-cost-averaging`, `rebalancing-benefits`, `bond-duration-risk`

完了済み: `reit-in-portfolio`（横棒）

## アーキテクチャ
- 汎用クライアントコンポーネント `frontend/src/components/ColumnChart.tsx`（`"use client"`）を新設。`variant` propで種別を切り替え、rechartsで描画。
- データ算出は `frontend/src/lib/column-chart-data.ts` にヘルパー追加（純関数・テスト対象）。
- 各コラムページ `frontend/src/app/columns/[slug]/page.tsx` で、slug→variant のマップに基づき `<ColumnChart variant=... />` を本文前に描画。対象外slugは描画しない。
- `reit-in-portfolio` の既存 `ColumnAssetChart` は `ColumnChart variant="bar"` に統合（重複排除）。

## データヘルパー（column-chart-data.ts 追加）
- `getScatterRows()`: 全資産 {name, risk, return}
- `getCorrelationData()`: {tickers, matrix}
- `getHistoricalReturnRows(tickers)`: {name, r1y, r3y, r5y, r10y}
- `getSharpeRows(tickers)`: {name, sharpe}（(return−rf)/vol）
- `getRiskContributionRows()`: 均等加重でのリスク寄与度（相関×ボラから試算）
- `getRadarRows(tickers)`: {metric, 各資産の値}（多指標正規化）
- 既存 `getColumnAssetRows(tickers)` を汎用bar用に流用

## 非目標
- 概念4本へのデータグラフ追加（実データが無いため）。
- 新規依存の追加（recharts既存）。
- インタラクティブなフィルタ・アニメーション。

## 制約
- 数値は全て `market-data.json` 由来。試算・代理はコラム本文と図キャプションに明記。
- 既存33テスト・ビルドを壊さない。新ヘルパーにはTDDでテスト追加。

## 採用アプローチ
- 汎用 `ColumnChart` コンポーネント＋variant切替で10本を1コンポーネントに集約（DRY）。