import { timestampDate } from "@bufbuild/protobuf/wkt";
import { useQuery } from "@connectrpc/connect-query";
import { Activity, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { check } from "@/gen/jobpulse/v1/health-HealthService_connectquery";
import { ServingStatus } from "@/gen/jobpulse/v1/health_pb";

export function HealthStatusCard() {
  const { data, error, isPending, isFetching, refetch } = useQuery(
    check,
    {},
    { retry: false },
  );

  const isServing = !error && data?.status === ServingStatus.SERVING;
  const checkedAt = data?.timestamp
    ? timestampDate(data.timestamp).toISOString()
    : null;

  return (
    <Card data-testid="health-status-card">
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle>Backend ConnectRPC Health</CardTitle>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Live status from{" "}
            <code className="font-mono-tabular text-[var(--color-text-primary)]">
              jobpulse.v1.HealthService/Check
            </code>
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Recheck
        </button>
      </CardHeader>

      <CardContent className="space-y-3">
        {isPending && (
          <Badge variant="pending" data-testid="health-status-badge">
            <Activity className="h-3.5 w-3.5 animate-pulse" />
            Checking API...
          </Badge>
        )}

        {!isPending && isServing && (
          <div className="space-y-3">
            <Badge variant="success" data-testid="health-status-badge">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Connected — Serving
            </Badge>

            <dl className="grid grid-cols-1 gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-[var(--spacing-md)] text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[var(--color-text-muted)]">Service</dt>
                <dd
                  className="font-mono-tabular mt-0.5 font-medium text-[var(--color-text-primary)]"
                  data-testid="health-service-name"
                >
                  {data.service}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Server Timestamp (UTC)</dt>
                <dd
                  className="font-mono-tabular mt-0.5 font-medium text-[var(--color-text-primary)]"
                  data-testid="health-timestamp"
                >
                  {checkedAt ?? "—"}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {!isPending && !isServing && (
          <div className="space-y-2">
            <Badge variant="destructive" data-testid="health-status-badge">
              <AlertCircle className="h-3.5 w-3.5" />
              API Unavailable
            </Badge>
            <p className="font-mono-tabular text-xs text-[var(--color-fit-low-fg)]">
              {error instanceof Error
                ? error.message
                : "HealthService returned NOT_SERVING"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
