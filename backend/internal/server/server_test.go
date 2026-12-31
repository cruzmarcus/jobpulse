package server_test

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"connectrpc.com/connect"

	jobpulsev1 "github.com/cruzmarcus/jobpulse/backend/gen/jobpulse/v1"
	"github.com/cruzmarcus/jobpulse/backend/gen/jobpulse/v1/jobpulsev1connect"
	"github.com/cruzmarcus/jobpulse/backend/internal/server"
)

func newTestLogger() *slog.Logger {
	return slog.New(slog.NewTextHandler(io.Discard, nil))
}

func TestHTTPHealthProbe(t *testing.T) {
	t.Parallel()

	ts := httptest.NewServer(server.NewHandler(newTestLogger(), []string{"http://localhost:5173"}))
	t.Cleanup(ts.Close)

	resp, err := ts.Client().Get(ts.URL + "/health")
	if err != nil {
		t.Fatalf("GET /health failed: %v", err)
	}
	defer func() { _ = resp.Body.Close() }()

	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected status 200, got %d", resp.StatusCode)
	}

	var body struct {
		Status  string `json:"status"`
		Service string `json:"service"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
		t.Fatalf("decode /health JSON: %v", err)
	}
	if body.Status != "ok" {
		t.Errorf("expected status %q, got %q", "ok", body.Status)
	}
	if body.Service != "jobpulse-api" {
		t.Errorf("expected service %q, got %q", "jobpulse-api", body.Service)
	}
}

func TestHealthServiceCheckRPC(t *testing.T) {
	t.Parallel()

	ts := httptest.NewServer(server.NewHandler(newTestLogger(), []string{"http://localhost:5173"}))
	t.Cleanup(ts.Close)

	client := jobpulsev1connect.NewHealthServiceClient(ts.Client(), ts.URL)
	resp, err := client.Check(context.Background(), connect.NewRequest(&jobpulsev1.CheckRequest{}))
	if err != nil {
		t.Fatalf("HealthService.Check failed: %v", err)
	}

	if resp.Msg.GetStatus() != jobpulsev1.ServingStatus_SERVING_STATUS_SERVING {
		t.Errorf("expected SERVING_STATUS_SERVING, got %v", resp.Msg.GetStatus())
	}
	if resp.Msg.GetService() != "jobpulse-api" {
		t.Errorf("expected service %q, got %q", "jobpulse-api", resp.Msg.GetService())
	}
	if resp.Msg.GetTimestamp() == nil || resp.Msg.GetTimestamp().AsTime().IsZero() {
		t.Errorf("expected non-zero timestamp, got %v", resp.Msg.GetTimestamp())
	}
}

func TestCORSAllowsConfiguredOrigins(t *testing.T) {
	t.Parallel()

	ts := httptest.NewServer(server.NewHandler(newTestLogger(), []string{"http://localhost:5173"}))
	t.Cleanup(ts.Close)

	tests := []struct {
		name            string
		origin          string
		wantAllowOrigin string
	}{
		{
			name:            "allows configured Vite dev origin",
			origin:          "http://localhost:5173",
			wantAllowOrigin: "http://localhost:5173",
		},
		{
			name:            "rejects unconfigured origin",
			origin:          "https://evil.example.com",
			wantAllowOrigin: "",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			req, err := http.NewRequest(http.MethodOptions, ts.URL+jobpulsev1connect.HealthServiceCheckProcedure, nil)
			if err != nil {
				t.Fatalf("build OPTIONS request: %v", err)
			}
			req.Header.Set("Origin", tc.origin)
			req.Header.Set("Access-Control-Request-Method", http.MethodPost)
			req.Header.Set("Access-Control-Request-Headers", "Content-Type, Connect-Protocol-Version")

			resp, err := ts.Client().Do(req)
			if err != nil {
				t.Fatalf("OPTIONS request failed: %v", err)
			}
			defer func() { _ = resp.Body.Close() }()

			if got := resp.Header.Get("Access-Control-Allow-Origin"); got != tc.wantAllowOrigin {
				t.Errorf("Access-Control-Allow-Origin = %q, want %q", got, tc.wantAllowOrigin)
			}
		})
	}
}

func TestRunBindsAndShutsDownGracefully(t *testing.T) {
	t.Parallel()

	ctx, cancel := context.WithCancel(context.Background())
	cancel()

	err := server.Run(ctx, server.Config{
		Addr:           "127.0.0.1:0",
		AllowedOrigins: []string{server.DefaultAllowedOrigin},
	}, newTestLogger())
	if err != nil {
		t.Fatalf("server.Run returned unexpected error: %v", err)
	}
}

func TestRunReturnsErrorWhenPortOccupied(t *testing.T) {
	t.Parallel()

	occupied, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("listen occupied port: %v", err)
	}
	t.Cleanup(func() { _ = occupied.Close() })

	err = server.Run(context.Background(), server.Config{
		Addr: occupied.Addr().String(),
	}, newTestLogger())
	if err == nil {
		t.Fatal("expected server.Run to fail when address is already in use")
	}
	if !strings.Contains(err.Error(), "listen") {
		t.Errorf("expected wrapped listen error, got: %v", err)
	}
}
