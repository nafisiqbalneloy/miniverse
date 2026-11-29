"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only stars, for lists and public pages. */
export function Stars({ value, className }: { value: number | null; className?: string }) {
  if (!value) return null;
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn("size-3.5", n <= value ? "fill-primary text-primary" : "text-muted-foreground/40")}
          aria-hidden
        />
      ))}
    </span>
  );
}

/** Click a star to rate. Click the same star again to clear. */
export function StarInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Rating" className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(value === n ? null : n)}
          className="rounded p-0.5 transition-transform duration-150 hover:scale-110"
        >
          <Star
            className={cn(
              "size-6 transition-colors duration-150",
              value !== null && n <= value ? "fill-primary text-primary" : "text-muted-foreground/50",
            )}
            aria-hidden
          />
        </button>
      ))}
      {value !== null && <span className="ml-2 text-xs text-muted-foreground">{value} of 5</span>}
    </div>
  );
}
