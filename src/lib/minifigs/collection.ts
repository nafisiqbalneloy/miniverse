import type { Minifig, MinifigCondition, MinifigStatus } from "@/lib/types";

export const SORTS = ["newest", "oldest", "name", "price-desc", "year-desc"] as const;
export type SortKey = (typeof SORTS)[number];

export const SORT_LABELS: Record<SortKey, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  name: "Name A to Z",
  "price-desc": "Price high to low",
  "year-desc": "Year new to old",
};

export interface Filters {
  q: string;
  status: MinifigStatus | "all";
  condition: MinifigCondition | "all";
  /** series id, "none" for figures without a series, or "all" */
  series: string;
}

export const NO_FILTERS: Filters = { q: "", status: "all", condition: "all", series: "all" };

type Item = Pick<
  Minifig,
  "name" | "theme" | "notes" | "status" | "condition" | "series_id" | "price_paid" | "year" | "created_at"
>;

export function filterAndSort<T extends Item>(items: T[], filters: Filters, sort: SortKey): T[] {
  const q = filters.q.trim().toLowerCase();
  const out = items.filter((m) => {
    if (filters.status !== "all" && m.status !== filters.status) return false;
    if (filters.condition !== "all" && m.condition !== filters.condition) return false;
    if (filters.series === "none" && m.series_id !== null) return false;
    if (filters.series !== "all" && filters.series !== "none" && m.series_id !== filters.series) {
      return false;
    }
    if (q) {
      const hay = `${m.name} ${m.theme ?? ""} ${m.notes ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const price = (m: Item) => (m.price_paid === null ? -1 : Number(m.price_paid));
  const cmp: Record<SortKey, (a: Item, b: Item) => number> = {
    newest: (a, b) => b.created_at.localeCompare(a.created_at),
    oldest: (a, b) => a.created_at.localeCompare(b.created_at),
    name: (a, b) => a.name.localeCompare(b.name),
    "price-desc": (a, b) => price(b) - price(a),
    "year-desc": (a, b) => (b.year ?? 0) - (a.year ?? 0),
  };
  return out.sort(cmp[sort]);
}

export function paginate<T>(items: T[], page: number, perPage: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page), pageCount);
  return {
    items: items.slice((current - 1) * perPage, current * perPage),
    page: current,
    pageCount,
  };
}
