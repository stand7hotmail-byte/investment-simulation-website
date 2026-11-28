# 設計ドキュメント: REIT・債券コラム記事4本の追加

## 概要と目的
既存コラム（11本）に続き、ポートフォリオの重要構成資産である「REIT（不動産投資信託）」と「債券」の有用性を検証するコラム4本を追加する。実シミュレータの資産データ（VNQ/VNQI、IEF/VWOB）に基づいた客観比較と、専用SVG図解3点で理解を助ける。

## 根拠データ（`frontend/src/lib/market-data.json`）
- **先進国REIT `VNQ`**: 期待リターン +7.1%、リスク 15.5%、配当 3.8%、経費率 0.13%
- **途上国REIT `VNQI`**: 期待リターン +8.1%、リスク 16.0%、配当 5.1%、経費率 0.12%
- **米国国債 `IEF`**: 期待リターン +2.5%、リスク 5.5%、配当 4.2%、経費率 0.15%
- **途上国政府債 `VWOB`**: 期待リターン +3.8%、リスク 3.95%、配当 6.2%、経費率 0.15%
- 参考: 米国株 `SPY`（+8.8%/17.5%）、金 `GLD`（+5.2%/15.0%）

## 要件・仕様

### 1. 追加記事（Markdown: `frontend/content/columns/<slug>.md`）
各記事はfrontmatter（title/date=2026-11-28/description）、見出し、比較表、SVG図解、シミュレーター導線を含む。

1. **`reit-in-portfolio.md`**
   - タイトル: REITは株と債券の中間？インフレに強い実物資産の落とし穴
   - 図解: `/images/reit-dividend-yield.svg`
   - 表: VNQ vs VNQI vs SPY（期待リターン・リスク・配当利回り）

2. **`reit-vs-stock-bond.md`**
   - タイトル: REIT vs 株式 vs 債券：3資産の役割分担をデータで比較
   - 図解: なし（比較表中心。既存SVGの参照も可）
   - 表: REIT・株式・債券の3軸（リターン/リスク/配当/相関/最適比率）

3. **`bond-usefulness.md`**
   - タイトル: 金利が上がった今、債券は本当に不要か？インカムと分散の再評価
   - 図解: `/images/bond-stock-negative-corr.svg`
   - 表: 株100% vs 株80%+債券20% vs 株60%+債券40%（ドローダウン比較）

4. **`bond-duration-risk.md`**
   - タイトル: 債券の金利リスク（デュレーション）超入門：なぜ利上げで債券が下がるのか
   - 図解: `/images/bond-duration-concept.svg`
   - 表: 短期債 vs 中期債 vs 長期債（デュレーションと金利感応度）

### 2. SVG図解（`frontend/public/images/<name>.svg`）
- `viewBox="0 0 800 500"`、既存SVGと統一パレット（Slate/Blue/Emerald/Red/Amber）。
- 1. `reit-dividend-yield.svg`: 高配当の魅力と株価下落の二面性
- 2. `bond-stock-negative-corr.svg`: 株安時の債券の逆相関クッション（金利上昇時の例外も注記）
- 3. `bond-duration-concept.svg`: 金利上昇→債券価格下落の逆相関カーブ（短期/長期の感応度差）

### 3. 検証
- `frontend/tests/columns.test.ts`（既存）で全15記事のメタデータ・HTML・参照画像存在を検証。
- `npm test` と `npm run build`（SSG全ページ生成）で確認。

## 採用アプローチ
- **アプローチA（一括作成）**: 4記事＋3SVGを一括作成し、テスト・ビルドで検証（前回と同方針）。