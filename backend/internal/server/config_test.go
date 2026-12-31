package server_test

import (
	"context"
	"io"
	"log/slog"
	"reflect"
	"testing"

	"github.com/cruzmarcus/jobpulse/backend/internal/server"
)

func TestConfigFromEnv(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name string
		env  map[string]string
		want server.Config
	}{
		{
			name: "uses defaults when env is empty",
			env:  map[string]string{},
			want: server.Config{
				Addr:           server.DefaultAddr,
				AllowedOrigins: []string{server.DefaultAllowedOrigin},
				LogLevel:       slog.LevelInfo,
			},
		},
		{
			name: "trims custom address and splits multiple CORS origins",
			env: map[string]string{
				"API_ADDR":             "  127.0.0.1:9090  ",
				"CORS_ALLOWED_ORIGINS": " http://localhost:5173 , https://app.example.com , , ",
				"LOG_LEVEL":            "DEBUG",
			},
			want: server.Config{
				Addr:           "127.0.0.1:9090",
				AllowedOrigins: []string{"http://localhost:5173", "https://app.example.com"},
				LogLevel:       slog.LevelDebug,
			},
		},
		{
			name: "falls back to defaults for whitespace or comma-only values",
			env: map[string]string{
				"API_ADDR":             "   ",
				"CORS_ALLOWED_ORIGINS": " , , ",
				"LOG_LEVEL":            "  unknown ",
			},
			want: server.Config{
				Addr:           server.DefaultAddr,
				AllowedOrigins: []string{server.DefaultAllowedOrigin},
				LogLevel:       slog.LevelInfo,
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()

			got := server.ConfigFromEnv(func(key string) string {
				return tc.env[key]
			})
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("ConfigFromEnv() = %+v, want %+v", got, tc.want)
			}
		})
	}
}

func TestParseLogLevel(t *testing.T) {
	t.Parallel()

	tests := []struct {
		raw  string
		want slog.Level
	}{
		{raw: "debug", want: slog.LevelDebug},
		{raw: " DEBUG ", want: slog.LevelDebug},
		{raw: "info", want: slog.LevelInfo},
		{raw: "warn", want: slog.LevelWarn},
		{raw: "WARN", want: slog.LevelWarn},
		{raw: "error", want: slog.LevelError},
		{raw: "", want: slog.LevelInfo},
		{raw: "trace", want: slog.LevelInfo},
	}

	for _, tc := range tests {
		t.Run("raw="+tc.raw, func(t *testing.T) {
			t.Parallel()

			if got := server.ParseLogLevel(tc.raw); got != tc.want {
				t.Errorf("ParseLogLevel(%q) = %v, want %v", tc.raw, got, tc.want)
			}
		})
	}
}

func TestNewLoggerHonorsLevel(t *testing.T) {
	t.Parallel()

	ctx := context.Background()

	debugLogger := server.NewLogger(io.Discard, slog.LevelDebug)
	if !debugLogger.Enabled(ctx, slog.LevelDebug) {
		t.Error("expected debug logger to enable LevelDebug")
	}

	warnLogger := server.NewLogger(io.Discard, slog.LevelWarn)
	if warnLogger.Enabled(ctx, slog.LevelInfo) {
		t.Error("expected warn logger to disable LevelInfo")
	}
	if !warnLogger.Enabled(ctx, slog.LevelWarn) {
		t.Error("expected warn logger to enable LevelWarn")
	}
}
