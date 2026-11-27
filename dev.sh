#!/usr/bin/env bash
# Run the FastAPI backend (:8000) and Next.js frontend (:3000) together.
set -euo pipefail
cd "$(dirname "$0")"
(cd backend && uv run uvicorn app.main:app --reload --port 8000) &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT
cd frontend && pnpm install --silent && pnpm dev --port 3000
