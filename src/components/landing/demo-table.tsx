"use client";

import { PartyPopper } from "lucide-react";
import { useMemo, useState } from "react";
import { PixelPlaceholder } from "@/components/minifigs/pixel-placeholder";
import { StatusBadge } from "@/components/minifigs/status-badge";
import { DEMO_SERIES } from "@/lib/demo-data";
import { type MinifigStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const NEXT: Record<MinifigStatus, MinifigStatus> = {
  owned: "wishlist",
  wishlist: "duplicate",
  duplicate: "owned",
};

/** A live, editable slice of the app using made-up data. Nothing here is saved. */
export function DemoTable() {
  const [seriesIndex, setSeriesIndex] = useState(0);
  // status overrides, keyed by series index + row index
  const [overrides, setOverrides] = useState<Record<string, MinifigStatus>>({});

  const series = DEMO_SERIES[seriesIndex];
  const rows = series.figures.map((f, i) => ({
    key: `${seriesIndex}-${i}`,
    name: f[0],
    status: overrides[`${seriesIndex}-${i}`] ?? f[1],
    price: f[3],
  }));

  const owned = useMemo(
    () => new Set(rows.filter((r) => r.status === "owned").map((r) => r.name)).size,
    [rows],
  );
  const percent = Math.min(100, (owned / series.total) * 100);
  const complete = owned >= series.total;

  return (
    <div className="notch p-0">
      <div role="tablist" aria-label="Demo collection" className="flex gap-1.5 border-b p-3">
        {DEMO_SERIES.map((s, i) => (
          <button
            key={s.name}
            role="tab"
            type="button"
            aria-selected={i === seriesIndex}
            onClick={() => setSeriesIndex(i)}
            className={cn(
              "rounded-full border px-3.5 py-1 text-xs font-medium transition-colors duration-150",
              i === seriesIndex ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 border-b bg-muted/40 p-4">
        <span className="font-pixel text-3xl leading-none">
          {owned} <span className="text-lg text-muted-foreground">of {series.total} collected</span>
        </span>
        <div
          role="progressbar"
          aria-label="Collection progress"
          aria-valuenow={Math.round(percent)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="hidden h-2.5 flex-1 overflow-hidden rounded-full bg-muted sm:block"
        >
          <div
            className={cn("h-full rounded-full transition-[width] duration-150", complete ? "bg-success" : "bg-primary")}
            style={{ width: `${percent}%` }}
          />
        </div>
        {complete && (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success">
            <PartyPopper className="size-3.5" aria-hidden /> Complete
          </span>
        )}
      </div>

      <ul className="max-h-[24rem] divide-y overflow-y-auto">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center gap-3 px-4 py-2 text-sm">
            <div className="size-9 shrink-0 overflow-hidden rounded-md">
              <PixelPlaceholder seed={r.name} name={r.name} />
            </div>
            <span className="flex-1 truncate font-medium">{r.name}</span>
            <button
              type="button"
              onClick={() => setOverrides((o) => ({ ...o, [r.key]: NEXT[r.status] }))}
              aria-label={`${r.name}: ${r.status}. Click to change.`}
              className="rounded-full transition-transform duration-150 hover:scale-105"
            >
              <StatusBadge status={r.status} className="w-36" />
            </button>
            <span className="hidden w-14 text-right font-mono text-xs sm:inline">
              {r.price === null ? "" : `$${r.price.toFixed(2)}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
