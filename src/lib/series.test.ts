import { describe, expect, it } from "vitest";
import { seriesProgress } from "./series";
import type { Series } from "./types";

const s: Series = { id: "s1", user_id: "u", name: "Space Patrol", total_count: 12, year: 2019, is_public: false, created_at: "" };
const fig = (name: string, status: "owned" | "wishlist" | "duplicate", series_id: string | null = "s1") => ({
  id: name + status,
  name,
  status,
  series_id,
});

describe("seriesProgress", () => {
  it("counts owned figures out of the total, e.g. 9/12", () => {
    const owned = Array.from({ length: 9 }, (_, i) => fig(`Fig ${i}`, "owned"));
    const [p] = seriesProgress([s], owned);
    expect(p.owned).toBe(9);
    expect(p.total).toBe(12);
    expect(p.percent).toBe(75);
    expect(p.complete).toBe(false);
  });

  it("lists wishlist figures by name plus unnamed empty slots", () => {
    const figs = [
      ...Array.from({ length: 9 }, (_, i) => fig(`Fig ${i}`, "owned")),
      fig("Captain Vega", "wishlist"),
      fig("Cargo Droid", "wishlist"),
    ];
    const [p] = seriesProgress([s], figs);
    expect(p.missingNamed).toEqual(["Captain Vega", "Cargo Droid"]);
    expect(p.missingUnnamed).toBe(1);
  });

  it("does not count duplicates twice or figures from other series", () => {
    const figs = [fig("A", "owned"), fig("A", "duplicate"), fig("B", "owned", "other"), fig("C", "owned", null)];
    const [p] = seriesProgress([s], figs);
    expect(p.owned).toBe(1);
  });

  it("is complete at 12/12 and never goes negative", () => {
    const figs = Array.from({ length: 12 }, (_, i) => fig(`F${i}`, "owned"));
    const [p] = seriesProgress([s], figs);
    expect(p.complete).toBe(true);
    expect(p.missingUnnamed).toBe(0);
  });
});
