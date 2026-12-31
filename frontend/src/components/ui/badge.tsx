import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--color-brand-tint)] text-[var(--color-brand-primary)]",
        success:
          "border-[var(--color-fit-high-fg)]/25 bg-[var(--color-fit-high-bg)] text-[var(--color-fit-high-fg)]",
        pending:
          "border-[var(--color-status-analyzing-fg)]/25 bg-[var(--color-status-analyzing-bg)] text-[var(--color-status-analyzing-fg)]",
        destructive:
          "border-[var(--color-fit-low-fg)]/25 bg-[var(--color-fit-low-bg)] text-[var(--color-fit-low-fg)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
