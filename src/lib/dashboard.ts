import type { Minifig } from "@/lib/types";

type Item = Pick<Minifig, "id" | "name" | "status" | "price_paid" | "created_at">;

export interface DashboardStats<T extends Item> {
  owned: number;
  wishlist: number;
  duplicates: number;
  /** Sum of price paid across figures you own or hold as duplicates. */
  totalSpent: number;
  recent: T[];
  mostValuable: T[];
}

export function dashboardStats<T extends Item>(figures: T[], listSize = 5): DashboardStats<T> {
  const held = figures.filter((f) => f.status !== "wishlist");
  const totalCents = held.reduce((sum, f) => sum + Math.round(Number(f.price_paid ?? 0) * 100), 0);
  return {
    owned: figures.filter((f) => f.status === "owned").length,
    wishlist: figures.filter((f) => f.status === "wishlist").length,
    duplicates: figures.filter((f) => f.status === "duplicate").length,
    totalSpent: totalCents / 100,
    recent: [...figures].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, listSize),
    mostValuable: held
      .filter((f) => f.price_paid !== null && Number(f.price_paid) > 0)
      .sort((a, b) => Number(b.price_paid) - Number(a.price_paid))
      .slice(0, listSize),
  };
}
