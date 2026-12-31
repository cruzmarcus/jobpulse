# jobpulse

A personal, zero-cost (`$0`) job application tracker and AI fit-scoring platform built with **Go**, **ConnectRPC + Protocol Buffers**, **PostgreSQL**, **local Ollama**, and **React + TypeScript**.

## Prerequisites

Verify installed tools anytime with `make check-tools`:

| Tool | Purpose | Install (macOS / Homebrew) |
| --- | --- | --- |
| **Go** (`>= 1.26`) | Backend API, ConnectRPC handlers, worker pool | `brew install go` |
| **Node.js & npm** (`>= 20`) | React + TypeScript frontend, Vitest, Playwright | `brew install node` |
| **Docker & Docker Compose** | Local PostgreSQL 16 database | Docker Desktop / OrbStack |
| **Buf** | Protobuf linting (`buf lint`) & Go/TS codegen (`buf generate`) | `brew install bufbuild/buf/buf` |
| **sqlc** | Type-safe SQL → Go codegen (Slice 1+) | `brew install sqlc` |
| **goose** | SQL database migrations (Slice 1+) | `brew install goose` |
| **Ollama** | Local zero-cost LLM fit analysis (Slice 3+) | `brew install ollama` |
| **golangci-lint** *(optional)* | Extra Go static analysis in pre-commit & CI | `brew install golangci-lint` |

## Quickstart

```bash
# 1. Install repository Git hooks (once per clone)
./scripts/install-hooks.sh

# 2. Copy local environment defaults
cp .env.example .env

# 3. Install frontend dependencies & generate Protobuf Go/TS bindings
npm --prefix frontend install
make generate

# 4. Start PostgreSQL 16
make up

# 5. Run backend (:8080) and frontend (:5173) in separate terminals
make run-backend
make run-frontend
```

Verify connectivity:
- HTTP probe: `curl http://localhost:8080/health`
- ConnectRPC JSON: `curl -X POST http://localhost:8080/jobpulse.v1.HealthService/Check -H 'Content-Type: application/json' -d '{}'`
- Frontend UI: open `http://localhost:5173`

## Architecture

Architectural decisions are tracked as Architecture Decision Records in [`docs/adr/`](docs/adr/README.md) (and mirrored in the repository Wiki):

- [ADR 0001](docs/adr/0001-monorepo-and-phased-scope.md) — Monorepo Layout, Zero-Cost Constraint & Phased Scope
- [ADR 0002](docs/adr/0002-go-backend-repository-pattern-and-postgres.md) — PostgreSQL with `pgx`, `sqlc`, `goose` & Go Repository Pattern
- [ADR 0003](docs/adr/0003-connectrpc-and-protobuf-api-contract.md) — ConnectRPC & Protocol Buffers (`buf`) as the API Contract
- [ADR 0004](docs/adr/0004-async-ai-analysis-worker-and-local-ollama.md) — Async Go Worker Pool, Local Ollama AI & Smart Polling
- [ADR 0005](docs/adr/0005-react-typescript-frontend-stack.md) — Vite, React, TypeScript & UI Architecture
- [ADR 0006](docs/adr/0006-design-system-and-v1-ux-enhancements.md) — Signal Studio Design System & v1 Benchmark UX Enhancements

## Development Workflow

See [CONTRIBUTING.md](CONTRIBUTING.md) for Gitflow branching (`main` = dev, `release/*` = prod), TDD + functional + Playwright E2E testing requirements, and Git hook setup (`./scripts/install-hooks.sh`).

## Stack

- **Backend:** Go, `connect-go`, `chi`, `pgx/v5`, `sqlc`, `goose`, `slog`, local Ollama (`AIAnalyzer` interface), goroutine worker pool
- **API Contract:** Protocol Buffers (`proto3`) + Buf CLI
- **Frontend:** Vite, React, TypeScript (strict), Tailwind CSS, `shadcn/ui`, TanStack Query (`@connectrpc/connect-query`), `@dnd-kit`
- **Database:** PostgreSQL 16 (Docker Compose locally)
