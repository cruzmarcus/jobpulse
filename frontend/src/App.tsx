import { useState } from "react";
import type { Transport } from "@connectrpc/connect";
import { TransportProvider } from "@connectrpc/connect-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Briefcase, LayoutDashboard } from "lucide-react";
import { HealthStatusCard } from "@/components/HealthStatusCard";
import { Badge } from "@/components/ui/badge";
import { defaultTransport } from "@/lib/transport";

export interface AppProps {
  transport?: Transport;
}

export function App({ transport = defaultTransport }: AppProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <TransportProvider transport={transport}>
      <QueryClientProvider client={queryClient}>
        <div className="flex min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
          <aside
            aria-label="Primary navigation"
            className="flex w-[var(--spacing-rail)] shrink-0 flex-col justify-between bg-[var(--color-bg-rail)] p-[var(--spacing-lg)] text-[var(--color-text-inverse)]"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] text-[var(--color-text-inverse)]">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold tracking-tight">jobpulse</div>
                  <div className="font-mono-tabular text-[11px] text-[var(--color-text-inverse-muted)]">
                    Signal Studio · v1
                  </div>
                </div>
              </div>

              <nav className="space-y-1 text-sm">
                <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-rail-active)] px-[var(--spacing-md)] py-[var(--spacing-sm)] font-medium text-[var(--color-text-inverse)]">
                  <LayoutDashboard className="h-4 w-4 text-[var(--color-brand-primary)]" />
                  System Status
                </div>
              </nav>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--color-border-rail)] bg-[var(--color-bg-rail-active)]/60 p-[var(--spacing-md)] text-xs text-[var(--color-text-inverse-muted)]">
              <div className="font-mono-tabular text-[11px] text-[var(--color-text-inverse)]">
                $0 Local Stack
              </div>
              <p className="mt-1 leading-relaxed">
                Go ConnectRPC · Postgres 16 · Vite React
              </p>
            </div>
          </aside>

          <main className="flex-1 p-[var(--spacing-xl)]">
            <div className="mx-auto max-w-4xl space-y-6">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-default)] pb-[var(--spacing-lg)]">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                    Workspace Foundation
                  </h1>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Slice 0 verification for end-to-end Protobuf + ConnectRPC connectivity.
                  </p>
                </div>
                <Badge variant="default" className="font-mono-tabular">
                  Slice 0
                </Badge>
              </header>

              <HealthStatusCard />
            </div>
          </main>
        </div>
      </QueryClientProvider>
    </TransportProvider>
  );
}
