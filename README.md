# jobpulse

A personal, zero-cost job application tracker and AI fit-scoring platform built with **Go**, **ConnectRPC + Protocol Buffers**, **PostgreSQL**, and **React + TypeScript**.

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
- **Database:** PostgreSQL (Docker Compose locally)
