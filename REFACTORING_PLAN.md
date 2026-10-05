# リファクタリング計画 — Refinement Plan

## 背景
このプロジェクトでは、ETFデータの構造強化（beta、yield、expenseRatio）、アセット拡張（IEMG、XLK）、歴史リターンの追加（r_1y/3y/5y/10y）、リスク指標の追加（maxDrawdown）を複数回行いました。これにより `refresh_market_data.mjs` は約300行になり、データ取得・計算・出力が混在しています。技術的負債を整理し、保守性と拡張性を向上させる必要があります。

## 目標
コードベースを分割・型安全化し、今後の金融データ拡張（新ETF追加、リスク指標追加）を容易にします。

## 1. `refresh_market_data.mjs` の分割

### 現状の問題
- 1ファイル（約300行）にデータ取得、計算、出力を全て含む
- `fetchETFData` と `fetchDaily` が混在し、テスト困難

### 計画
```
scripts/
  fetch-market-data.mjs     # API呼び出し（ETF Explorer + Nasdaq）
  compute-correlation.mjs   # ピアソン相関計算
  build-market-data.mjs     # JSON出力生成
  refresh_market_data.mjs   # エントリポイント（統合）
```

### メリット
- 各モジュールの単体テストが可能
- API変更時の影響範囲を限定

## 2. 型安全性の強化（TypeScript化）

### 対象
- `market-data.json` の構造を `.d.ts` で定義
- `Asset` インターフェースに `maxDrawdown`, `r_1y` などを正式追加

### 計画
```typescript
// src/lib/market-data.d.ts
interface ETFData {
  symbol: string;
  name: string;
  expenseRatio: number;
  yield: number;
  totalAssets: number;
  beta?: number;
  maxDrawdown?: number;
  historicalReturns?: {
    r_1y: number; r_3y: number; r_5y: number; r_10y: number;
  };
}
```

## 3. エラーハンドリングの統一

### 現状
- `fetchDaily`: `try/catch` + `abort` あり
- `fetchETFData`: 単純な `throw`
- `main`: `catch` で `process.exit(3)`

### 計画
- エラークラスを定義（`MarketDataError`, `APIError`）
- ログレベル統一（`console.error` → `logger.error`）
- リトライロジックを共通関数に抽出

## 4. データ検証レイヤーの追加

### 計画
```javascript
function validateMarketData(data) {
  const errors = [];
  // assets数チェック (8-10)
  // correlation行列の正定値チェック
  // expenseRatio範囲 (0-1)
  // yield範囲 (>=0)
  return { valid: errors.length === 0, errors };
}
```

## 5. 環境変数による設定外部化

### 計画
```bash
# .env
ETF_EXPLORER_API_URL=https://etfexplorer.com/api/v1/etf/
NASDAQ_FAKE_DELAY_MS=1200
OUTPUT_FILE=frontend/src/lib/market-data.json
```

## 6. テストカバレッジ

### 計画
- `tests/market-data.test.ts`: データ構造検証
- `tests/fetch-etf.test.ts`: APIモックテスト
- `tests/correlation.test.ts`: 相関計算の正確性

## 優先順位
1. ファイル分割（最も重要）
2. 型定義の追加
3. エラーハンドリング統一
4. データ検証
5. 環境変数化
6. テスト

## 承認を待つ
この計画を承認してから、フェーズ1（ファイル分割）から実行します。
