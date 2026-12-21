#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel)"

chmod +x "$REPO_ROOT/.githooks/pre-commit" "$REPO_ROOT/.githooks/pre-push"
git -C "$REPO_ROOT" config core.hooksPath .githooks

echo "✅ Git hooks installed (core.hooksPath = .githooks)."
echo "   - pre-commit: enforces Gitflow branching, linters, and unit tests"
echo "   - pre-push:   blocks direct pushes to main"
