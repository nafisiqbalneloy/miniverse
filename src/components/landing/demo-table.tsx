"use client";

import { PartyPopper, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { DEMO_SERIES } from "@/lib/demo-data";
import { STATUS_LABELS, type MinifigStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { paletteFor, PixelFigure } from "./pixel-figure";

const NEXT: Record<MinifigStatus, MinifigStatus> = {
  owned: "wishlist",
  wishlist: "duplicate",
  duplicate: "owned",
};

const PILL: Record<MinifigStatus, string> = {
  owned: "border-success/40 bg-success/10 text-success",
  wishlist: "border-primary/50 bg-primary/10 text-brand-text",
  duplicate: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

const DOT: Record<MinifigStatus, string> = {
  owned: "bg-success",
  wishlist: "bg-primary",
  duplicate: "bg-amber-500",
};

/** A live, editable slice of the app using made-up data. Nothing here is saved. */
export function DemoTable() {
  const [seriesIndex, setSeriesIndex] = useState(0);
  const [q, setQ] = useState("");
  // status overrides, keyed by series index + row index
  const [overrides, setOverrides] = useState<Record<string, MinifigStatus>>({});

  const series = DEMO_SERIES[seriesIndex];
  const rows = series.figures.map((f, i) => ({
    key: `${seriesIndex}-${i}`,
    name: f[0],
    status: overrides[`${seriesIndex}-${i}`] ?? f[1],
    condition: f[2],
    price: f[3],
  }));

  const owned = useMemo(
    () => new Set(rows.filter((r) => r.status === "owned").map((r) => r.name)).size,
    [rows],
  );
  const shown = rows.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase()));
  const percent = Math.min(100, (owned / series.total) * 100);
  const complete = owned >= series.total;

  return (
    <div className="notch p-0">
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <div role="tablist" aria-label="Demo series" className="flex flex-wrap gap-1.5">
          {DEMO_SERIES.map((s, i) => (
            <button
              key={s.name}
              role="tab"
              type="button"
              aria-selected={i === seriesIndex}
              onClick={() => setSeriesIndex(i)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors duration-150",
                i === seriesIndex
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-44">
          <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
          <Input aria-label="Search demo figures" placeholder="Search" className="h-8 pl-8" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="flex items-center gap-4 border-b bg-muted/40 p-4">
        <span className="font-pixel text-3xl leading-none">
          {owned}/{series.total}
        </span>
        <div
          role="progressbar"
          aria-label="Series completion"
          aria-valuenow={Math.round(percent)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn("h-full rounded-full transition-[width] duration-150", complete ? "bg-success" : "bg-primary")}
            style={{ width: `${percent}%` }}
          />
        </div>
        {complete && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success">
            <PartyPopper className="size-3.5" aria-hidden /> Complete
          </span>
        )}
      </div>

      <ul className="max-h-[22rem] divide-y overflow-y-auto">
        {shown.map((r) => (
          <li key={r.key} className="flex items-center gap-3 px-4 py-2 text-sm">
            <div className="size-8 shrink-0 rounded-md bg-muted p-1">
              <PixelFigure palette={paletteFor(r.name)} />
            </div>
            <span className="flex-1 truncate">{r.name}</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">{r.condition}</span>
            <button
              type="button"
              onClick={() => setOverrides((o) => ({ ...o, [r.key]: NEXT[r.status] }))}
              aria-label={`${r.name}: ${STATUS_LABELS[r.status]}. Click to change.`}
              className={cn(
                "inline-flex w-40 items-center gap-2 rounded-full border px-2.5 py-0.5 text-left text-xs transition-colors duration-150 hover:brightness-95",
                PILL[r.status],
              )}
            >
              <span className={cn("size-1.5 rounded-full", DOT[r.status])} aria-hidden />
              {STATUS_LABELS[r.status]}
            </button>
            <span className="w-14 text-right font-mono text-xs">{r.price === null ? "" : `$${r.price.toFixed(2)}`}</span>
          </li>
        ))}
        {shown.length === 0 && <li className="px-4 py-6 text-sm text-muted-foreground">No figure matches.</li>}
      </ul>
    </div>
  );
}
