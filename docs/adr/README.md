# Architecture Decision Records (ADRs)

This directory tracks significant architectural decisions made for **jobpulse**. Each ADR captures the context, the decision made, alternatives considered, and expected trade-offs.

## Index

| ADR | Title | Status | Date |
| :--- | :--- | :--- | :--- |
| [0001](0001-monorepo-and-phased-scope.md) | Monorepo Layout, Zero-Cost Constraint & Phased Scope | Accepted | 2026-12-20 |
| [0002](0002-go-backend-repository-pattern-and-postgres.md) | PostgreSQL with `pgx`, `sqlc`, `goose` & Go Repository Pattern | Accepted | 2026-12-20 |
| [0003](0003-connectrpc-and-protobuf-api-contract.md) | ConnectRPC & Protocol Buffers (`buf`) as the API Contract | Accepted | 2026-12-20 |
| [0004](0004-async-ai-analysis-worker-and-local-ollama.md) | Async Go Worker Pool, Local Ollama AI & Smart Polling | Accepted | 2026-12-20 |
| [0005](0005-react-typescript-frontend-stack.md) | Vite, React, TypeScript & UI Architecture | Accepted | 2026-12-20 |
| [0006](0006-design-system-and-v1-ux-enhancements.md) | Signal Studio Design System & v1 Benchmark UX Enhancements | Accepted | 2026-12-21 |

## Creating a New ADR

1. Copy the template below into `NNNN-short-kebab-title.md`.
2. Fill in **Context**, **Decision**, **Alternatives Considered**, and **Consequences**.
3. Add a row to the index table above.

```markdown
# ADR NNNN: Title

- **Status:** Proposed | Accepted | Superseded by ADR-XXXX
- **Date:** YYYY-MM-DD

## Context
What problem or requirement forced this decision?

## Decision
What did we decide to do?

## Alternatives Considered
What other options were evaluated and why were they not chosen?

## Consequences
What becomes easier, harder, or constrained as a result?
```
