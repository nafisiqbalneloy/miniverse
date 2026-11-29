import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PixelPlaceholder } from "@/components/minifigs/pixel-placeholder";
import { buttonVariants } from "@/components/ui/button";
import { dashboardStats } from "@/lib/dashboard";
import { listMinifigs, type MinifigWithPhoto } from "@/lib/minifigs/queries";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const money = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Stat({ label, value, mono }: { label: string; value: string | number; mono?: boolean }) {
  return (
    <div className="rounded-[10px] border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-2 text-3xl tracking-tight", mono ? "font-mono" : "font-pixel")}>{value}</p>
    </div>
  );
}

function FigureList({ title, items, empty, showPrice }: { title: string; items: MinifigWithPhoto[]; empty: string; showPrice?: boolean }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-medium">{title}</h2>
      {items.length === 0 ? (
        <p className="rounded-[10px] border p-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y rounded-[10px] border">
          {items.map((f) => (
            <li key={f.id}>
              <Link href={`/collection/${f.id}/edit`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted">
                <div className="size-9 shrink-0 overflow-hidden rounded-md border bg-muted">
                  {f.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- signed URL
                    <img src={f.photo_url} alt="" className="size-full object-cover" />
                  ) : (
                    <PixelPlaceholder seed={f.id} />
                  )}
                </div>
                <span className="flex-1 truncate text-sm font-medium">{f.name}</span>
                <span className="text-xs text-muted-foreground">
                  {showPrice ? "" : STATUS_LABELS[f.status]}
                </span>
                <span className="w-20 text-right font-mono text-xs">
                  {f.price_paid !== null && Number(f.price_paid) > 0 ? money(Number(f.price_paid)) : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const [{ data: profile }, figures] = await Promise.all([
    supabase.from("profiles").select("display_name").single(),
    listMinifigs(),
  ]);
  const stats = dashboardStats(figures);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl tracking-tight">Hello, {profile?.display_name ?? "collector"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here is where your collection stands.</p>
        </div>
        <Link href="/collection/new" className={cn(buttonVariants({ size: "lg" }), "h-9")}>
          <Plus className="size-4" /> Add figure
        </Link>
      </div>

      {figures.length === 0 ? (
        <div className="rounded-[10px] border border-dashed p-10">
          <h2 className="font-pixel text-xl">Nothing to count yet</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Add your first figure and these numbers fill in on their own.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Owned" value={stats.owned} />
            <Stat label="Wishlist" value={stats.wishlist} />
            <Stat label="For trade" value={stats.duplicates} />
            <Stat label="Total spent" value={money(stats.totalSpent)} mono />
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            <FigureList title="Recently added" items={stats.recent} empty="Nothing yet." />
            <FigureList title="Most valuable" items={stats.mostValuable} empty="Add a price paid to see your most valuable figures." showPrice />
          </div>
        </>
      )}
    </div>
  );
}
