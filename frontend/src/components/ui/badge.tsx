import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--color-brand-primary-subtle)] text-[var(--color-brand-primary)]",
        healthy:
          "border-[var(--color-fit-high)]/25 bg-[var(--color-fit-high-bg)] text-[var(--color-fit-high)]",
        analyzing:
          "border-[var(--color-fit-analyzing)]/25 bg-[var(--color-fit-analyzing-bg)] text-[var(--color-fit-analyzing)]",
        error:
          "border-[var(--color-fit-low)]/25 bg-[var(--color-fit-low-bg)] text-[var(--color-fit-low)]",
        neutral:
          "border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] text-[var(--color-text-secondary)]",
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
