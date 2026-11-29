import { STATUS_LABELS, type MinifigStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLE: Record<MinifigStatus, string> = {
  owned: "border-success/40 bg-success/10 text-success",
  wishlist: "border-primary/50 bg-primary/10 text-brand-text",
  duplicate: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

const DOT: Record<MinifigStatus, string> = {
  owned: "bg-success",
  wishlist: "bg-primary",
  duplicate: "bg-amber-500",
};

/** Coloured pill for a figure's status. */
export function StatusBadge({ status, className }: { status: MinifigStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLE[status],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOT[status])} aria-hidden />
      {STATUS_LABELS[status]}
    </span>
  );
}
