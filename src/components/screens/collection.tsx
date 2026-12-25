"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FigureDialog, useTag } from "@/components/app/pieces";
import { H1 } from "@/components/app/shell";
import { Shelf, ShelfItem } from "@/components/figure/shelf";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Status } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const TABS: [Status | "all", string][] = [
  ["all", "All"],
  ["owned", "Owned"],
  ["wishlist", "Wanted"],
  ["trade", "For trade"],
];
export const SELECT = "h-11 rounded-lg border border-input bg-background px-3 text-base";
export function CollectionScreen() {
  const { myFigs, mySeries } = useStore();
  const [tab, setTab] = useState<Status | "all">("all");
  const [q, setQ] = useState("");
  const [series, setSeries] = useState("");
  const [sort, setSort] = useState("new");
  const [open, setOpen] = useState<string | null>(null);
  const tag = useTag();
  const list = myFigs.filter(
    (f) =>
      (tab === "all" || f.status === tab) &&
      (!series || f.seriesId === series) &&
      f.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className={H1}>Your collection</h1>
        <Link href="/series" className={buttonVariants({ variant: "secondary" })}>
          Series
        </Link>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <div
          className="flex max-w-full overflow-x-auto rounded-lg bg-secondary p-1"
          role="group"
          aria-label="Status"
        >
          {TABS.map(([v, t]) => (
            <button
              key={v}
              type="button"
              aria-pressed={tab === v}
              onClick={() => setTab(v)}
              className={cn(
                "h-9 shrink-0 rounded-md px-3.5 font-medium",
                tab === v && "bg-background shadow-xs",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative min-w-full flex-1 sm:min-w-48">
          <Search
            className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="find"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search your figures"
            placeholder="Search your figures"
            className="h-11 pl-9 text-base"
          />
        </div>
        <select
          id="by-series"
          aria-label="Series"
          className={cn(SELECT, "max-sm:flex-1")}
          value={series}
          onChange={(e) => setSeries(e.target.value)}
        >
          <option value="">Every series</option>
          {mySeries.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          id="sort"
          aria-label="Sort"
          className={cn(SELECT, "max-sm:flex-1")}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="new">Newest first</option>
          <option value="name">Name</option>
          <option value="price">Highest price</option>
        </select>
      </div>
      <div className="mt-6">
        {list.length ? (
          <Shelf>
            {list.map((f) => (
              <ShelfItem key={f.id} fig={f} tag={tag(f)} onClick={() => setOpen(f.id)} />
            ))}
          </Shelf>
        ) : (
          <div className="rounded-lg bg-wall p-8">
            <p className="text-xl font-bold">
              {myFigs.length ? "No figure matches that" : "Your shelf is empty"}
            </p>
            <p className="mt-1 mb-5 text-muted-foreground">
              {myFigs.length
                ? "Try another name or show everything again."
                : "Add the first figure you own, or one you want."}
            </p>
            {myFigs.length ? (
              <Button
                onClick={() => {
                  setQ("");
                  setTab("all");
                  setSeries("");
                }}
              >
                Show everything
              </Button>
            ) : (
              <Link href="/collection/new" className={buttonVariants()}>
                Add figure
              </Link>
            )}
          </div>
        )}
      </div>
      <FigureDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}
