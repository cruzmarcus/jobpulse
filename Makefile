.PHONY: up down generate run-backend run-frontend test test-backend test-functional test-frontend test-e2e lint check-tools

up:
	docker compose up -d --wait

down:
	docker compose down

generate:
	buf lint
	buf generate

run-backend:
	set -a; [ -f .env ] && . ./.env; set +a; cd backend && go run ./cmd/api

run-frontend:
	npm --prefix frontend run dev

lint:
	buf lint
	@UNFORMATTED="$$(find backend -name '*.go' -not -path '*/gen/*' -exec gofmt -l {} +)"; \
	if [ -n "$$UNFORMATTED" ]; then echo "Unformatted Go files:"; echo "$$UNFORMATTED"; exit 1; fi
	cd backend && go vet ./...
	@if command -v golangci-lint >/dev/null 2>&1; then cd backend && golangci-lint run ./...; fi
	npm --prefix frontend run lint
	npm --prefix frontend run typecheck

test: test-backend test-frontend

test-backend:
	cd backend && go test -race ./...

test-functional:
	cd backend && go test -race -tags=functional ./...

test-frontend:
	npm --prefix frontend run test -- --run

test-e2e:
	npm --prefix frontend run test:e2e

check-tools:
	@for cmd in go node npm docker ollama buf sqlc goose; do \
		if command -v $$cmd >/dev/null 2>&1; then \
			printf "OK   %-12s %s\n" "$$cmd" "$$(command -v $$cmd)"; \
		else \
			printf "MISS %-12s (install before running)\n" "$$cmd"; \
		fi; \
	done
