# jobpulse — Agent Instructions

Personal, 100% free (`$0`) job application tracker and AI fit-scoring platform built with **Go** (`connect-go`, `pgx/v5`, `sqlc`, `goose`), **Protocol Buffers (`buf`)**, **PostgreSQL**, **local Ollama**, and **React + TypeScript + Tailwind + shadcn/ui**.

## Source of Truth
- **Figma Design System & UI Handoff:** `https://www.figma.com/design/mhBeQ36FIFlkJYzHbz2HQ7` (Signal Studio — dark slate rail `#0F172A`, bright workspace `#F3F5F8`, Cobalt `#2563EB`, Inter + JetBrains Mono, 8px radius)
- **ADRs:** `docs/adr/` (synced to GitHub Wiki `https://github.com/cruzmarcus/jobpulse/wiki`)
- **Domain Glossary:** `GLOSSARY.md`
- **GitHub Issues:** `cruzmarcus/jobpulse` (Epic `#10`, Slices `#11`–`#18`)

## Engineering Guardrails
- **Zero-cost constraint:** Never introduce paid services, paid LLM APIs, or paid hosting requirements.
- **Idiomatic learning:** Treat the repo owner as a senior Python engineer learning Go, Protobuf/ConnectRPC, and TypeScript/React — keep modules deep with clean seams (`internal/domain`, consumer-defined interfaces in `internal/service`, `internal/repository/postgres`).
- **Contract-first:** Define RPC contracts in `proto/jobpulse/v1/*.proto` and generate Go & TypeScript code via `buf generate`; never hand-duplicate DTOs.

## Gitflow & Branching Rules (Mandatory)
- **`main` is the development / integration branch ("dev version").**
- **Never commit directly to `main`** and never push directly to `main`. All changes enter `main` via a Pull Request from a topic branch after lint and tests pass.
- **Topic branches** (branched from `main`, merged back to `main` via PR):
  - `feat/<short-description>` — new features or vertical slices
  - `fix/<short-description>` — bug fixes
  - `chore/<short-description>` — tooling, config, dependencies, repo maintenance
  - `docs/<short-description>` — documentation and ADRs
  - `refactor/<short-description>` — behavior-preserving refactors
  - `test/<short-description>` — standalone test additions
- **Production releases** use the `release/` prefix (e.g., `release/v1.0.0`), branched from `main` to stabilize, run the full functional + E2E suite, tag (`vX.Y.Z`), and deploy to production. Merge any release stabilization fixes back into `main`.
- **Production hotfixes** use `hotfix/<short-description>`, branched from the active `release/*` branch (or release tag) and merged back into both `release/*` and `main`.
- **Commits:** Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).
- **Git hooks:** Never bypass repository Git hooks (`--no-verify`) unless explicitly instructed by the repo owner. Run `./scripts/install-hooks.sh` in any fresh clone.

## Testing & TDD Rules (Mandatory)
- **Always practice TDD (Red → Green → Refactor):** Follow `.agents/skills/tdd/SKILL.md`. Write a failing test first for one behavior at a time, implement the minimal code to pass, then refactor. Do not ship production logic without tests driving it.
- **Unit tests (required for every commit & PR, enforced by `.githooks/pre-commit`):**
  - **Backend (`backend/`):** Fast, table-driven Go unit tests (`go test -race ./...`) using interface mocks for repositories and external dependencies.
  - **Frontend (`frontend/`):** Vitest + React Testing Library tests (`npm --prefix frontend run test`) covering component behavior, state transitions, and hooks.
- **Functional tests (required for every backend feature/slice):**
  - Go functional/integration tests gated by `//go:build functional` (`go test -race -tags=functional ./...`) exercising real ConnectRPC handlers, services, and PostgreSQL repositories against the local Docker Postgres database.
- **Frontend E2E tests (mandatory for every user-facing frontend feature/slice):**
  - Playwright E2E tests under `frontend/e2e/` (`npm --prefix frontend run test:e2e`) verifying complete browser workflows (navigation, drag-and-drop, filters, forms, drawers, polling) before a frontend PR is considered done.
- **Linting (enforced by `.githooks/pre-commit` & CI):**
  - `buf lint` for `.proto` contracts
  - `gofmt`, `go vet ./...`, and `golangci-lint` (when installed) for Go
  - ESLint + TypeScript strict check (`tsc --noEmit`) for React/TypeScript

## Agent skills

### Issue tracker

Issues and specs live as GitHub Issues on `cruzmarcus/jobpulse` via the `gh` CLI (PRs as a request surface: off). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` at the repo root and ADRs under `docs/adr/`). See `docs/agents/domain.md`.
