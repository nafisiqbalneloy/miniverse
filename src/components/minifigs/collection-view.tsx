"use client";

import { ChevronLeft, ChevronRight, LayoutGrid, Plus, Rows3, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useOptimistic, startTransition } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteMinifig, setMinifigStatus } from "@/lib/minifigs/actions";
import {
  filterAndSort,
  NO_FILTERS,
  paginate,
  SORT_LABELS,
  SORTS,
  type Filters,
  type SortKey,
} from "@/lib/minifigs/collection";
import type { MinifigWithPhoto } from "@/lib/minifigs/queries";
import {
  CONDITION_LABELS,
  CONDITIONS,
  STATUS_LABELS,
  STATUSES,
  type MinifigStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { PixelPlaceholder } from "./pixel-placeholder";
import { Stars } from "./star-rating";
import { StatusBadge } from "./status-badge";

const PER_PAGE = 12;

type Change = { type: "delete"; id: string } | { type: "status"; id: string; status: MinifigStatus };

function reduce(list: MinifigWithPhoto[], change: Change) {
  return change.type === "delete"
    ? list.filter((f) => f.id !== change.id)
    : list.map((f) => (f.id === change.id ? { ...f, status: change.status } : f));
}

const money = (v: number | null) => (v === null ? "" : `$${Number(v).toFixed(2)}`);

function Thumb({ f, className }: { f: MinifigWithPhoto; className?: string }) {
  return (
    <div className={cn("overflow-hidden bg-muted", className)}>
      {f.photo_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- signed URL
        <img src={f.photo_url} alt="" className="size-full object-cover" />
      ) : (
        <PixelPlaceholder seed={f.id} name={f.name} />
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  items,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  items: { value: string; label: string }[];
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger aria-label={label} className="h-9 w-full sm:w-auto sm:min-w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function CollectionView({
  figures,
  series,
}: {
  figures: MinifigWithPhoto[];
  series: { id: string; name: string }[];
}) {
  const [optimistic, applyChange] = useOptimistic(figures, reduce);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "table">("grid");

  const changeView = setView;
  function setFilter(patch: Partial<Filters>) {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  }

  const seriesName = useMemo(() => new Map(series.map((s) => [s.id, s.name])), [series]);
  const filtered = useMemo(() => filterAndSort(optimistic, filters, sort), [optimistic, filters, sort]);
  const paged = paginate(filtered, page, PER_PAGE);
  const filtering = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  function changeStatus(f: MinifigWithPhoto, status: MinifigStatus) {
    startTransition(async () => {
      applyChange({ type: "status", id: f.id, status });
      const r = await setMinifigStatus(f.id, status);
      if (!r.ok) toast.error(r.error);
    });
  }
  function remove(f: MinifigWithPhoto) {
    if (!window.confirm(`Delete ${f.name}? This can't be undone.`)) return;
    startTransition(async () => {
      applyChange({ type: "delete", id: f.id });
      const r = await deleteMinifig(f.id);
      if (r.ok) toast.success("Figure deleted.");
      else toast.error(r.error);
    });
  }

  const statusItems = [
    { value: "all", label: "All statuses" },
    ...STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
  ];
  const conditionItems = [
    { value: "all", label: "Any condition" },
    ...CONDITIONS.map((c) => ({ value: c, label: CONDITION_LABELS[c] })),
  ];
  const seriesItems = [
    { value: "all", label: "All series" },
    { value: "none", label: "No series" },
    ...series.map((s) => ({ value: s.id, label: s.name })),
  ];
  const sortItems = SORTS.map((s) => ({ value: s, label: SORT_LABELS[s] }));
  const rowStatusItems = STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }));

  if (optimistic.length === 0) {
    return (
      <div className="mt-10 rounded-[10px] border border-dashed p-10">
        <h2 className="font-pixel text-xl">Your shelf is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Add the first figure you own, or one you are hunting for. Photos and prices are optional.
        </p>
        <Link href="/collection/new" className={cn(buttonVariants(), "mt-5 h-9")}>
          <Plus className="size-4" /> Add your first figure
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search figures"
            placeholder="Search name, theme or notes"
            className="h-9 pl-8"
            value={filters.q}
            onChange={(e) => setFilter({ q: e.target.value })}
          />
        </div>
        <FilterSelect label="Status" value={filters.status} items={statusItems} onChange={(v) => setFilter({ status: v as Filters["status"] })} />
        <FilterSelect label="Condition" value={filters.condition} items={conditionItems} onChange={(v) => setFilter({ condition: v as Filters["condition"] })} />
        <FilterSelect label="Series" value={filters.series} items={seriesItems} onChange={(v) => setFilter({ series: v })} />
        <FilterSelect label="Sort" value={sort} items={sortItems} onChange={(v) => setSort(v as SortKey)} />
        <div className="flex rounded-lg border p-0.5" role="group" aria-label="View">
          <Button type="button" size="icon-sm" variant={view === "grid" ? "secondary" : "ghost"} aria-pressed={view === "grid"} aria-label="Grid view" onClick={() => changeView("grid")}>
            <LayoutGrid className="size-4" />
          </Button>
          <Button type="button" size="icon-sm" variant={view === "table" ? "secondary" : "ghost"} aria-pressed={view === "table"} aria-label="Table view" onClick={() => changeView("table")}>
            <Rows3 className="size-4" />
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        {filtered.length} of {optimistic.length} figures
        {filtering && (
          <button type="button" className="ml-2 text-brand-text underline-offset-4 hover:underline" onClick={() => { setFilters(NO_FILTERS); setPage(1); }}>
            Clear filters
          </button>
        )}
      </p>

      {filtered.length === 0 ? (
        <p className="rounded-[10px] border p-8 text-sm text-muted-foreground">
          No figures match those filters.
        </p>
      ) : view === "grid" ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {paged.items.map((f) => (
            <li key={f.id} className="group relative rounded-[10px] border bg-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60">
              <Link href={`/collection/${f.id}/edit`} className="block">
                <Thumb f={f} className="aspect-square rounded-t-[10px]" />
                <div className="space-y-1 p-3">
                  <p className="truncate text-sm font-medium">{f.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {(f.series_id && seriesName.get(f.series_id)) || f.theme || CONDITION_LABELS[f.condition]}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <StatusBadge status={f.status} />
                    <Stars value={f.rating} />
                    <span className="font-mono">{money(f.price_paid)}</span>
                  </div>
                </div>
              </Link>
              <Button type="button" size="icon-sm" variant="secondary" aria-label={`Delete ${f.name}`} className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100" onClick={() => remove(f)}>
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Figure</TableHead>
                <TableHead>Series</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead className="text-right">Year</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.items.map((f) => (
                <TableRow key={f.id}>
                  <TableCell>
                    <Link href={`/collection/${f.id}/edit`} className="flex items-center gap-3 hover:underline">
                      <Thumb f={f} className="size-8 shrink-0 rounded-md border" />
                      <span className="font-medium">{f.name}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{(f.series_id && seriesName.get(f.series_id)) || ""}</TableCell>
                  <TableCell>
                    <Select items={rowStatusItems} value={f.status} onValueChange={(v) => v && changeStatus(f, v as MinifigStatus)}>
                      <SelectTrigger size="sm" aria-label={`Status of ${f.name}`} className="w-auto"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {rowStatusItems.map((i) => (<SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{CONDITION_LABELS[f.condition]}</TableCell>
                  <TableCell className="text-right font-mono">{f.year ?? ""}</TableCell>
                  <TableCell className="text-right font-mono">{money(f.price_paid)}</TableCell>
                  <TableCell>
                    <Button type="button" size="icon-sm" variant="ghost" aria-label={`Delete ${f.name}`} onClick={() => remove(f)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {paged.pageCount > 1 && (
        <nav className="flex items-center justify-between" aria-label="Pagination">
          <Button type="button" variant="outline" size="sm" disabled={paged.page <= 1} onClick={() => setPage(paged.page - 1)}>
            <ChevronLeft className="size-4" /> Previous
          </Button>
          <span className="font-mono text-xs text-muted-foreground">
            {paged.page} / {paged.pageCount}
          </span>
          <Button type="button" variant="outline" size="sm" disabled={paged.page >= paged.pageCount} onClick={() => setPage(paged.page + 1)}>
            Next <ChevronRight className="size-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}
