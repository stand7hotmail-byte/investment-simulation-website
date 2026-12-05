# 最大シャープレシオ vs S&P500 コラム追加 設計

## 目的
S&P500（SPY）が一般に高評価だが、全資産から最大シャープレシオを求めると全く別の配分になることを示すコラムを追加する。

## ゴール
- 新規コラム `max-sharpe-vs-sp500.md` を `frontend/content/columns/` に追加。
- `market-data.json` の実データから算出した最大シャープ配分（VWOB 96.56% + BTC 3.44%、シャープ0.856）とSPY単体（シャープ0.457）を比較。
- 既存の `sharpe` グラフvariant（SPY/VWOB/BTC）とMarkdown表で可視化。
- `frontend/src/app/columns/[slug]/page.tsx` のslug→variantマップに追加。
- テストとビルドが通ることを確認。

## 非ゴール
- 新しいグラフvariantの追加。
- 静的SVGの新規作成。
- 既存 `sharpe-ratio-basics` の改変。

## 制約
- 数値は `market-data.json` の実データに基づく。
- 将来シミュレーションや代理データは使わない。
- 既存の列挙・テスト構造を壊さない。

## アプローチ
1. 新規Markdownファイルを作成（タイトル、日付、説明、本文、比較表）。
2. `page.tsx` の `CHART_VARIANTS` に `"max-sharpe-vs-sp500": { variant: "sharpe", tickers: ["SPY", "VWOB", "BTC"] }` を追加。
3. `npm test` と `npm run build` で検証。

## 残り
- 実装は上記アプローチに従う。