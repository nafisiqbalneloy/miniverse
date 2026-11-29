"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { DEMO_SERIES } from "@/lib/demo-data";
import { STATUS_LABELS, type MinifigStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const NEXT: Record<MinifigStatus, MinifigStatus> = {
  owned: "wishlist",
  wishlist: "duplicate",
  duplicate: "owned",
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

  return (
    <div className="rounded-[10px] border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <div role="tablist" aria-label="Demo series" className="flex flex-wrap gap-1">
          {DEMO_SERIES.map((s, i) => (
            <button
              key={s.name}
              role="tab"
              type="button"
              aria-selected={i === seriesIndex}
              onClick={() => setSeriesIndex(i)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                i === seriesIndex ? "border-primary bg-primary/10 text-foreground" : "text-muted-foreground hover:bg-muted",
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-48">
          <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
          <Input aria-label="Search demo figures" placeholder="Search" className="h-8 pl-8" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="flex items-center gap-4 border-b p-3">
        <span className="font-pixel text-2xl">
          {owned}/{series.total}
        </span>
        <div
          role="progressbar"
          aria-label="Series completion"
          aria-valuenow={Math.round((owned / series.total) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${Math.min(100, (owned / series.total) * 100)}%` }} />
        </div>
      </div>

      <ul className="max-h-80 divide-y overflow-y-auto">
        {shown.map((r) => (
          <li key={r.key} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex-1 truncate">{r.name}</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">{r.condition}</span>
            <button
              type="button"
              onClick={() => setOverrides((o) => ({ ...o, [r.key]: NEXT[r.status] }))}
              aria-label={`${r.name}: ${STATUS_LABELS[r.status]}. Click to change.`}
              className={cn(
                "w-36 rounded-full border px-2.5 py-0.5 text-left text-xs transition-colors hover:bg-muted",
                r.status === "owned" && "border-primary/50",
              )}
            >
              {STATUS_LABELS[r.status]}
            </button>
            <span className="w-14 text-right font-mono text-xs">{r.price === null ? "" : `$${r.price.toFixed(2)}`}</span>
          </li>
        ))}
        {shown.length === 0 && <li className="px-3 py-6 text-sm text-muted-foreground">No figure matches.</li>}
      </ul>
    </div>
  );
}
