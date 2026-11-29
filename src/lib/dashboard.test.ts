import { describe, expect, it } from "vitest";
import { dashboardStats } from "./dashboard";

const f = (id: string, status: "owned" | "wishlist" | "duplicate", price: number | null, created_at: string) => ({
  id,
  name: id,
  status,
  price_paid: price,
  created_at,
});

describe("dashboardStats", () => {
  const figs = [
    f("a", "owned", 5.1, "2026-01-01"),
    f("b", "owned", 89, "2026-02-01"),
    f("c", "wishlist", 20, "2026-03-01"),
    f("d", "duplicate", 0.2, "2026-04-01"),
    f("e", "owned", null, "2026-05-01"),
  ];
  const s = dashboardStats(figs, 2);

  it("counts by status", () => {
    expect([s.owned, s.wishlist, s.duplicates]).toEqual([3, 1, 1]);
  });
  it("sums spend without float drift and ignores wishlist prices", () => {
    expect(s.totalSpent).toBe(94.3);
  });
  it("lists newest and most valuable", () => {
    expect(s.recent.map((x) => x.id)).toEqual(["e", "d"]);
    expect(s.mostValuable.map((x) => x.id)).toEqual(["b", "a"]);
  });
  it("handles an empty collection", () => {
    expect(dashboardStats([]).totalSpent).toBe(0);
  });
});
