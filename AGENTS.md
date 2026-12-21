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

## Agent skills

### Issue tracker

Issues and specs live as GitHub Issues on `cruzmarcus/jobpulse` via the `gh` CLI (PRs as a request surface: off). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` at the repo root and ADRs under `docs/adr/`). See `docs/agents/domain.md`.
