#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

# 1. Protobuf lint (when buf.yaml exists)
if [[ -f "$REPO_ROOT/buf.yaml" ]]; then
  if command -v buf >/dev/null 2>&1; then
    echo "→ buf lint"
    buf lint
  else
    echo "❌ 'buf.yaml' exists but 'buf' is not installed on PATH."
    echo "   Install buf (e.g. brew install bufbuild/buf/buf) to lint Protobuf contracts."
    exit 1
  fi
fi

# 2. Backend formatting & static analysis (when backend/go.mod exists)
if [[ -f "$REPO_ROOT/backend/go.mod" ]]; then
  echo "→ Go formatting check (gofmt)"
  UNFORMATTED="$(find "$REPO_ROOT/backend" -name '*.go' -not -path '*/gen/*' -exec gofmt -l {} +)"
  if [[ -n "$UNFORMATTED" ]]; then
    echo "❌ Unformatted Go files detected. Run 'gofmt -w' on:"
    echo "$UNFORMATTED"
    exit 1
  fi

  echo "→ Go vet"
  (cd "$REPO_ROOT/backend" && go vet ./...)

  if command -v golangci-lint >/dev/null 2>&1; then
    echo "→ golangci-lint"
    (cd "$REPO_ROOT/backend" && golangci-lint run ./...)
  fi
fi

# 3. Frontend lint & typecheck (when frontend/package.json exists)
if [[ -f "$REPO_ROOT/frontend/package.json" ]]; then
  has_npm_script() {
    node -e "const pkg = require('$REPO_ROOT/frontend/package.json'); process.exit(pkg.scripts && pkg.scripts['$1'] ? 0 : 1)"
  }

  if has_npm_script "lint"; then
    echo "→ Frontend lint"
    npm --prefix "$REPO_ROOT/frontend" run lint
  fi

  if has_npm_script "typecheck"; then
    echo "→ Frontend typecheck"
    npm --prefix "$REPO_ROOT/frontend" run typecheck
  elif [[ -f "$REPO_ROOT/frontend/tsconfig.json" ]]; then
    echo "→ Frontend typecheck (tsc --noEmit)"
    (cd "$REPO_ROOT/frontend" && npx tsc --noEmit)
  fi
fi
