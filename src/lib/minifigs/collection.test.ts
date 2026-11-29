import { describe, expect, it } from "vitest";
import { filterAndSort, NO_FILTERS, paginate } from "./collection";

const base = {
  theme: null,
  notes: null,
  status: "owned" as const,
  condition: "loose" as const,
  series_id: null,
  price_paid: null,
  year: null,
};
const items = [
  { ...base, name: "Comet Pilot", price_paid: 5, created_at: "2026-01-01", theme: "Space" },
  { ...base, name: "Moon Cartographer", status: "wishlist" as const, price_paid: 9, created_at: "2026-02-01", series_id: "s1" },
  { ...base, name: "Airlock Technician", created_at: "2026-03-01", notes: "nice moon print" },
];

describe("filterAndSort", () => {
  it("searches name, theme and notes", () => {
    expect(filterAndSort(items, { ...NO_FILTERS, q: "moon" }, "name").map((i) => i.name)).toEqual([
      "Airlock Technician",
      "Moon Cartographer",
    ]);
    expect(filterAndSort(items, { ...NO_FILTERS, q: "space" }, "name")).toHaveLength(1);
  });

  it("filters by status and series", () => {
    expect(filterAndSort(items, { ...NO_FILTERS, status: "wishlist" }, "name")).toHaveLength(1);
    expect(filterAndSort(items, { ...NO_FILTERS, series: "s1" }, "name")).toHaveLength(1);
    expect(filterAndSort(items, { ...NO_FILTERS, series: "none" }, "name")).toHaveLength(2);
  });

  it("sorts by price with missing prices last and newest first", () => {
    expect(filterAndSort(items, NO_FILTERS, "price-desc").map((i) => i.price_paid)).toEqual([9, 5, null]);
    expect(filterAndSort(items, NO_FILTERS, "newest")[0].name).toBe("Airlock Technician");
  });
});

describe("paginate", () => {
  it("slices pages and clamps out-of-range pages", () => {
    const list = Array.from({ length: 25 }, (_, i) => i);
    expect(paginate(list, 1, 12).items).toHaveLength(12);
    expect(paginate(list, 3, 12).items).toHaveLength(1);
    expect(paginate(list, 99, 12).page).toBe(3);
    expect(paginate([], 1, 12).pageCount).toBe(1);
  });
});
