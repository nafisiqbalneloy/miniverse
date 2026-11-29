import { Heart, Plus, Repeat2, Trophy, Wallet, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PixelMascot } from "@/components/brand/pixel-mascot";
import { PixelPlaceholder } from "@/components/minifigs/pixel-placeholder";
import { StatusBadge } from "@/components/minifigs/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { dashboardStats } from "@/lib/dashboard";
import { listMinifigs, type MinifigWithPhoto } from "@/lib/minifigs/queries";
import { seriesProgress } from "@/lib/series";
import { createClient } from "@/lib/supabase/server";
import type { Series } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const money = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone,
  mono,
  delay,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  tone: string;
  mono?: boolean;
  delay: number;
}) {
  return (
    <div className="notch anim-rise p-4" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("flex size-8 items-center justify-center rounded-md", tone)}>
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className={cn("mt-3 text-4xl leading-none tracking-tight", mono ? "font-mono text-3xl" : "font-pixel")}>
        {value}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function FigureList({
  title,
  items,
  empty,
  showPrice,
}: {
  title: string;
  items: MinifigWithPhoto[];
  empty: string;
  showPrice?: boolean;
}) {
  return (
    <section>
      <h2 className="mb-3 font-pixel text-xl">{title}</h2>
      {items.length === 0 ? (
        <p className="rounded-[10px] border p-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-[10px] border bg-card">
          {items.map((f) => (
            <li key={f.id}>
              <Link
                href={`/collection/${f.id}/edit`}
                className="flex items-center gap-3 px-3 py-2.5 transition-colors duration-150 hover:bg-muted"
              >
                <div className="size-10 shrink-0 overflow-hidden rounded-md border">
                  {f.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- signed URL
                    <img src={f.photo_url} alt="" className="size-full object-cover" />
                  ) : (
                    <PixelPlaceholder seed={f.id} name={f.name} />
                  )}
                </div>
                <span className="flex-1 truncate text-sm font-medium">{f.name}</span>
                {!showPrice && <StatusBadge status={f.status} />}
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
  const [{ data: profile }, figures, { data: seriesRows }] = await Promise.all([
    supabase.from("profiles").select("display_name").single(),
    listMinifigs(),
    supabase.from("series").select("*").order("name"),
  ]);
  const stats = dashboardStats(figures);
  const sets = seriesProgress((seriesRows ?? []) as Series[], figures);
  const themeCounts = new Map<string, number>();
  for (const f of figures.filter((f) => f.status !== "wishlist")) {
    const key = f.theme?.trim() || "No theme";
    themeCounts.set(key, (themeCounts.get(key) ?? 0) + 1);
  }
  const themes = [...themeCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div className="anim-rise flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="loop-bob hidden sm:block">
            <PixelMascot size={52} />
          </div>
          <div>
            <h1 className="font-pixel text-3xl tracking-tight sm:text-4xl">
              Hello, {profile?.display_name ?? "collector"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Here is where your collection stands.</p>
          </div>
        </div>
        <Link href="/collection/new" className={cn(buttonVariants({ size: "lg" }), "h-10")}>
          <Plus className="size-4" /> Add figure
        </Link>
      </div>

      {figures.length === 0 ? (
        <div className="notch p-10">
          <h2 className="font-pixel text-2xl">Nothing to count yet</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Add your first figure and these numbers fill in on their own.
          </p>
          <Link href="/collection/new" className={cn(buttonVariants(), "mt-5 h-9")}>
            <Plus className="size-4" /> Add your first figure
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Owned" value={stats.owned} hint="figures on your shelf" icon={Trophy} tone="bg-success/15 text-success" delay={0} />
            <Stat label="Wishlist" value={stats.wishlist} hint="figures you want" icon={Heart} tone="bg-primary/15 text-brand-text" delay={70} />
            <Stat label="For trade" value={stats.duplicates} hint="spare duplicates" icon={Repeat2} tone="bg-amber-500/15 text-amber-700 dark:text-amber-300" delay={140} />
            <Stat label="Total spent" value={money(stats.totalSpent)} hint="on figures you hold" icon={Wallet} tone="bg-muted text-foreground" mono delay={210} />
          </div>

          {sets.length > 0 && (
            <section>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="font-pixel text-xl">Your series</h2>
                <Link href="/series" className="text-xs text-brand-text underline-offset-4 hover:underline">
                  See all
                </Link>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {sets.slice(0, 4).map((p) => (
                  <li key={p.series.id} className="rounded-[10px] border bg-card p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-medium">{p.series.name}</p>
                      <p className="shrink-0 text-xs text-muted-foreground">
                        <span className="font-pixel text-lg text-foreground">{p.owned}</span> owned,{" "}
                        {Math.max(0, p.total - p.owned)} to find
                      </p>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn("h-full rounded-full transition-[width] duration-150", p.complete ? "bg-success" : "bg-primary")}
                        style={{ width: `${p.percent}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {themes.length > 0 && (
            <section>
              <h2 className="mb-3 font-pixel text-xl">By theme</h2>
              <ul className="space-y-2.5 rounded-[10px] border bg-card p-4">
                {themes.map(([name, count]) => (
                  <li key={name} className="flex items-center gap-3 text-sm">
                    <span className="w-32 shrink-0 truncate font-medium">{name}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-150"
                        style={{ width: `${(count / themes[0][1]) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-xs">{count}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            <FigureList title="Recently added" items={stats.recent} empty="Nothing yet." />
            <FigureList
              title="Most valuable"
              items={stats.mostValuable}
              empty="Add a price paid to see your most valuable figures."
              showPrice
            />
          </div>
        </>
      )}
    </div>
  );
}
