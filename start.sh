#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  echo ""
  echo "停止しています..."
  kill "${BACK_PID:-}" 2>/dev/null || true
  kill "${FRONT_PID:-}" 2>/dev/null || true
  wait 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM

echo "==> バックエンドを起動 (http://127.0.0.1:8000)"
(cd "$ROOT/backend" && export PATH="$HOME/.local/bin:$PATH" && uv run python main.py) &
BACK_PID=$!

echo "==> フロントエンドを起動 (http://localhost:3000)"
(cd "$ROOT/frontend" && npm run dev) &
FRONT_PID=$!

echo ""
echo "ブラウザで http://localhost:3000 を開いてください。"
echo "API ドキュメント: http://127.0.0.1:8000/docs"
echo "Ctrl+C で両方停止"
wait
