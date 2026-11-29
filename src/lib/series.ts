import type { Minifig, Series } from "@/lib/types";

type FigureLite = Pick<Minifig, "id" | "name" | "status" | "series_id">;

export interface SeriesProgress {
  series: Series;
  owned: number;
  wishlist: number;
  total: number;
  percent: number;
  /** Wishlist figures of this series, by name. */
  missingNamed: string[];
  /** Slots with no figure added yet (total - owned - wishlist). */
  missingUnnamed: number;
  complete: boolean;
}

/**
 * Completion = figures with status "owned" out of the series total.
 * Duplicates for trade are extra copies, so they never count twice.
 * Missing = the series' wishlist figures by name, plus unnamed empty slots.
 */
export function seriesProgress(series: Series[], figures: FigureLite[]): SeriesProgress[] {
  return series.map((s) => {
    const mine = figures.filter((f) => f.series_id === s.id);
    const ownedNames = new Set(mine.filter((f) => f.status === "owned").map((f) => f.name.toLowerCase()));
    const owned = ownedNames.size;
    const wishlist = mine.filter((f) => f.status === "wishlist");
    const missingNamed = wishlist.map((f) => f.name).sort((a, b) => a.localeCompare(b));
    const missingUnnamed = Math.max(0, s.total_count - owned - wishlist.length);
    return {
      series: s,
      owned,
      wishlist: wishlist.length,
      total: s.total_count,
      percent: Math.min(100, Math.round((owned / s.total_count) * 100)),
      missingNamed,
      missingUnnamed,
      complete: owned >= s.total_count,
    };
  });
}
