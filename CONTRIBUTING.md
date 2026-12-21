# Contributing & Engineering Workflow

This repository follows **Gitflow**, **Test-Driven Development (TDD)**, and automated **pre-commit hooks** so `main` stays releasable at all times.

## 1. Setup Git Hooks (Required Once Per Clone)

```bash
./scripts/install-hooks.sh
```

This sets `git config core.hooksPath .githooks`, enabling:
- **`.githooks/pre-commit`**: Blocks direct commits on `main`, validates Gitflow branch prefixes, and runs linters + unit tests across `proto/`, `backend/`, and `frontend/`.
- **`.githooks/pre-push`**: Prevents accidental direct pushes to `main`.

## 2. Gitflow Branching Model

- **`main`** is the active development / integration branch (**dev version**).
  - **Never commit or push directly to `main`.**
  - All changes enter `main` through a Pull Request after lint and tests pass.
- **Working branches** (branched from `main`, merged back via PR):
  - `feat/<short-description>` — new features and vertical slices
  - `fix/<short-description>` — bug fixes
  - `chore/<short-description>` — tooling, config, maintenance
  - `docs/<short-description>` — documentation and ADRs
  - `refactor/<short-description>` — behavior-preserving refactors
  - `test/<short-description>` — standalone test additions
- **Production releases (`release/*`):**
  - Cut `release/vX.Y.Z` from `main` to stabilize a **production version**, run the full functional + E2E test suite, tag `vX.Y.Z`, and deploy.
  - Merge any release-stabilization fixes back into `main`.
- **Hotfixes (`hotfix/*`):**
  - Branch from the active `release/*` branch (or production tag) as `hotfix/<short-description>` and merge back into both `release/*` and `main`.

Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).

## 3. Testing Standards (TDD + Functional + E2E)

Every feature and bug fix must follow **TDD (Red → Green → Refactor)**:

1. **Unit Tests (fast, run on every commit via `pre-commit`):**
   - **Backend:** Table-driven Go tests (`go test -race ./...`) with interface mocks.
   - **Frontend:** Vitest + React Testing Library (`npm --prefix frontend run test`).
2. **Functional Tests (required for backend slices):**
   - Go integration/functional tests tagged with `//go:build functional` (`go test -race -tags=functional ./...`) verifying ConnectRPC endpoints, services, and PostgreSQL queries against Docker Postgres.
3. **End-to-End Tests (mandatory for frontend slices):**
   - Playwright browser tests (`frontend/e2e/`, run with `npm --prefix frontend run test:e2e`) covering critical user journeys end to end.
4. **Linting & Typechecks (run on every commit via `pre-commit`):**
   - Proto: `buf lint`
   - Go: `gofmt`, `go vet ./...`, and `golangci-lint` (if installed)
   - Frontend: ESLint + `tsc --noEmit`
