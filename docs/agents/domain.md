# Domain Docs

How the engineering skills should consume `jobpulse`'s domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root.
- **`docs/adr/`**: Read ADRs touching the area you are about to work in (`0001`–`0006`).

## File structure

Single-context repo:

```text
/
├── GLOSSARY.md
├── docs/
│   ├── adr/
│   │   ├── 0001-monorepo-and-phased-scope.md
│   │   ├── 0002-go-backend-repository-pattern-and-postgres.md
│   │   ├── 0003-connectrpc-and-protobuf-api-contract.md
│   │   ├── 0004-async-ai-analysis-worker-and-local-ollama.md
│   │   ├── 0005-react-typescript-frontend-stack.md
│   │   └── 0006-design-system-and-v1-ux-enhancements.md
│   └── agents/
│       ├── domain.md
│       └── issue-tracker.md
└── ...
```

## Use the glossary's vocabulary

When your output names a domain concept (in `.proto` messages, Go structs, SQL tables, React components, issue titles, or test names), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

## Flag ADR conflicts

If a proposal contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-000X (<title>), but worth reopening because…_
