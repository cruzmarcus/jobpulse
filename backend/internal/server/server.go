package server

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"connectrpc.com/connect"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"google.golang.org/protobuf/types/known/timestamppb"

	jobpulsev1 "github.com/cruzmarcus/jobpulse/backend/gen/jobpulse/v1"
	"github.com/cruzmarcus/jobpulse/backend/gen/jobpulse/v1/jobpulsev1connect"
)

const serviceName = "jobpulse-api"

type healthHandler struct{}

func (h *healthHandler) Check(
	_ context.Context,
	_ *connect.Request[jobpulsev1.CheckRequest],
) (*connect.Response[jobpulsev1.CheckResponse], error) {
	return connect.NewResponse(&jobpulsev1.CheckResponse{
		Status:    jobpulsev1.ServingStatus_SERVING_STATUS_SERVING,
		Service:   serviceName,
		Timestamp: timestamppb.New(time.Now().UTC()),
	}), nil
}

// NewHandler constructs the root HTTP/ConnectRPC handler.
// Pair with Run / RunOnListener (which enables HTTP/1.1 + unencrypted HTTP/2 h2c)
// so browser Connect/JSON clients and cleartext HTTP/2 gRPC clients share one port.
func NewHandler(logger *slog.Logger, allowedOrigins []string) http.Handler {
	if logger == nil {
		logger = slog.Default()
	}

	r := chi.NewRouter()
	r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins: allowedOrigins,
		AllowedMethods: []string{http.MethodGet, http.MethodPost, http.MethodOptions},
		AllowedHeaders: []string{
			"Accept",
			"Authorization",
			"Content-Type",
			"Connect-Protocol-Version",
			"Connect-Timeout-Ms",
			"Grpc-Timeout",
			"X-Grpc-Web",
			"X-User-Agent",
		},
		ExposedHeaders: []string{
			"Grpc-Status",
			"Grpc-Message",
			"Grpc-Status-Details-Bin",
		},
		MaxAge: 300,
	}))

	r.Get("/health", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_ = json.NewEncoder(w).Encode(map[string]string{
			"status":  "ok",
			"service": serviceName,
		})
	})

	interceptors := connect.WithInterceptors(newLoggingInterceptor(logger))
	healthPath, healthRPC := jobpulsev1connect.NewHealthServiceHandler(&healthHandler{}, interceptors)
	r.Mount(healthPath, healthRPC)

	return r
}

func newLoggingInterceptor(logger *slog.Logger) connect.UnaryInterceptorFunc {
	return func(next connect.UnaryFunc) connect.UnaryFunc {
		return func(ctx context.Context, req connect.AnyRequest) (connect.AnyResponse, error) {
			start := time.Now()
			resp, err := next(ctx, req)
			duration := time.Since(start)

			attrs := []any{
				slog.String("procedure", req.Spec().Procedure),
				slog.String("protocol", req.Peer().Protocol),
				slog.Duration("duration", duration),
			}
			if err != nil {
				attrs = append(attrs,
					slog.String("code", connect.CodeOf(err).String()),
					slog.String("error", err.Error()),
				)
				logger.ErrorContext(ctx, "rpc failed", attrs...)
				return resp, err
			}

			logger.InfoContext(ctx, "rpc completed", attrs...)
			return resp, nil
		}
	}
}
