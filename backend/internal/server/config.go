package server

import (
	"io"
	"log/slog"
	"strings"
)

const DefaultAllowedOrigin = "http://localhost:5173"

// ConfigFromEnv builds a Config from environment lookup values with safe defaults.
func ConfigFromEnv(lookup func(string) string) Config {
	addr := strings.TrimSpace(lookup("API_ADDR"))
	if addr == "" {
		addr = DefaultAddr
	}

	origins := splitCSV(lookup("CORS_ALLOWED_ORIGINS"))
	if len(origins) == 0 {
		origins = []string{DefaultAllowedOrigin}
	}

	return Config{
		Addr:           addr,
		AllowedOrigins: origins,
		LogLevel:       ParseLogLevel(lookup("LOG_LEVEL")),
	}
}

// ParseLogLevel converts a case-insensitive log level name into a slog.Level,
// defaulting to slog.LevelInfo for empty or unrecognized inputs.
func ParseLogLevel(raw string) slog.Level {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "debug":
		return slog.LevelDebug
	case "warn":
		return slog.LevelWarn
	case "error":
		return slog.LevelError
	default:
		return slog.LevelInfo
	}
}

// NewLogger constructs a structured text slog.Logger writing to w at level.
func NewLogger(w io.Writer, level slog.Level) *slog.Logger {
	return slog.New(slog.NewTextHandler(w, &slog.HandlerOptions{Level: level}))
}

func splitCSV(raw string) []string {
	parts := strings.Split(raw, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if trimmed := strings.TrimSpace(p); trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}
