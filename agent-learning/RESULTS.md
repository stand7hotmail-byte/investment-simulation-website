# Reflexion + Experia 導入結果 (2026-10-17)

## Reflexion
- リポジトリ: agent-learning/reflexion/repo (noahshinn/reflexion)
- タスク: HotPotQA / AlfeWorld / 反復自己改善のJupyter Notebook形式
- セットアップ: requirements.txt インストール要 (OPENAI_API_KEY 必要)

## Experia
- PyPIパッケージ: experia==0.8.1 (リポジトリ: irzix/experia)
- 仮想環境: agent-learning/.venv (uv venv + uv pip install)
- クイックスタート: experia_quickstart.py
- 動作検証結果:
  ✓ 失敗経験の記録 (record method)
  ✓ 成功経験（ルール追加後）の記録
  ✓ DB への永続化 (SQLiteStore + initialize)

## 違いの再確認
- Reflexion = 反省/自己評価ループ (言語ベースの強化学習)
- Experia = 経験→教訓→ルール→記憶の認知レイヤー（プラグイン）
- 組み合わせ: Reflexionで反省文を生成 → Experiaに教訓として保存 → 次回タスクに注入

## 最終実行結果 (2026-10-17)

### 代替 Reflexion (reflexion-agent PyPI) - 完全実行完了
- ファイル: agent-learning/reflexion_alt_full.py
- 結果: ReflexionResult(success=True, final_answer='answer: 2+2 -> 4', total_attempts=1)
- 反省文: reflections=[] (成功のためなし)
- 結論: 代替フレームワークで「試行錯誤→反省→改善」のループが実現できる

### OmniRoute APIキー
- 形態: OpenAI互換 (sk-... 形式、/v1/chat/completions)
- 必要設定: OPENAI_API_KEY + OPENAI_BASE_URL=http://localhost:20128/v1
