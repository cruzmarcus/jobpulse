import { useState } from "react";
import type { Transport } from "@connectrpc/connect";
import { TransportProvider } from "@connectrpc/connect-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Briefcase, LayoutDashboard, SlidersHorizontal } from "lucide-react";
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
            className="flex w-[var(--spacing-rail)] shrink-0 flex-col justify-between bg-[var(--color-bg-rail)] p-5 text-[var(--color-text-inverse)]"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--color-brand-primary)] text-white">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold tracking-tight">jobpulse</div>
                  <div className="font-mono-tabular text-[11px] text-slate-400">
                    Signal Studio · v1
                  </div>
                </div>
              </div>

              <nav className="space-y-1 text-sm">
                <div className="flex items-center gap-2.5 rounded-[var(--radius-control)] bg-[var(--color-bg-rail-hover)] px-3 py-2 font-medium text-white">
                  <LayoutDashboard className="h-4 w-4 text-[var(--color-brand-primary)]" />
                  System Status
                </div>
                <div className="flex items-center justify-between rounded-[var(--radius-control)] px-3 py-2 text-slate-400">
                  <span className="flex items-center gap-2.5">
                    <SlidersHorizontal className="h-4 w-4" />
                    Candidate Profile
                  </span>
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-slate-500">
                    Slice 1
                  </span>
                </div>
              </nav>
            </div>

            <div className="rounded-[var(--radius-control)] border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-400">
              <div className="font-mono-tabular text-[11px] text-slate-300">$0 Local Stack</div>
              <p className="mt-1 leading-relaxed">
                Go ConnectRPC · Postgres 16 · Vite React
              </p>
            </div>
          </aside>

          <main className="flex-1 p-[var(--spacing-section)]">
            <div className="mx-auto max-w-4xl space-y-6">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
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

export default App;
