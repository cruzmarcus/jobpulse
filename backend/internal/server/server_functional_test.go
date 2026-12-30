//go:build functional

package server_test

import (
	"context"
	"crypto/tls"
	"net"
	"net/http"
	"testing"
	"time"

	"connectrpc.com/connect"
	"golang.org/x/net/http2"

	jobpulsev1 "github.com/cruzmarcus/jobpulse/backend/gen/jobpulse/v1"
	"github.com/cruzmarcus/jobpulse/backend/gen/jobpulse/v1/jobpulsev1connect"
	"github.com/cruzmarcus/jobpulse/backend/internal/server"
)

func TestFunctionalH2CGRPCAndGracefulShutdown(t *testing.T) {
	t.Parallel()

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("listen tcp: %v", err)
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	errCh := make(chan error, 1)
	go func() {
		handler := server.NewHandler(newTestLogger(), []string{"http://localhost:5173"})
		errCh <- server.RunOnListener(ctx, ln, handler, newTestLogger())
	}()

	baseURL := "http://" + ln.Addr().String()

	// Use cleartext HTTP/2 (h2c) + standard gRPC protocol to verify grpcurl --plaintext compatibility.
	h2cClient := &http.Client{
		Transport: &http2.Transport{
			AllowHTTP: true,
			DialTLSContext: func(ctx context.Context, network, addr string, _ *tls.Config) (net.Conn, error) {
				var d net.Dialer
				return d.DialContext(ctx, network, addr)
			},
		},
		Timeout: 5 * time.Second,
	}

	rpcClient := jobpulsev1connect.NewHealthServiceClient(h2cClient, baseURL, connect.WithGRPC())
	resp, err := rpcClient.Check(context.Background(), connect.NewRequest(&jobpulsev1.CheckRequest{}))
	if err != nil {
		t.Fatalf("gRPC over h2c HealthService.Check failed: %v", err)
	}
	if resp.Msg.GetStatus() != jobpulsev1.ServingStatus_SERVING_STATUS_SERVING {
		t.Errorf("expected SERVING_STATUS_SERVING, got %v", resp.Msg.GetStatus())
	}
	if resp.Msg.GetService() != "jobpulse-api" {
		t.Errorf("expected service %q, got %q", "jobpulse-api", resp.Msg.GetService())
	}

	// Trigger graceful shutdown via context cancellation.
	cancel()

	select {
	case runErr := <-errCh:
		if runErr != nil {
			t.Fatalf("expected clean graceful shutdown, got error: %v", runErr)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("timed out waiting for graceful server shutdown")
	}
}
