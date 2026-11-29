import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { listMinifigs } from "@/lib/minifigs/queries";
import { STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Collection" };

/** Plain list for now. Step 6 replaces this with the grid/table, search, filters and paging. */
export default async function CollectionPage() {
  const figures = await listMinifigs();

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-pixel text-3xl tracking-tight">Collection</h1>
        <Link href="/collection/new" className={cn(buttonVariants({ size: "lg" }), "h-9")}>
          <Plus className="size-4" /> Add figure
        </Link>
      </div>

      {figures.length === 0 ? (
        <p className="mt-10 text-sm text-muted-foreground">
          No figures yet. Add your first one to get started.
        </p>
      ) : (
        <ul className="mt-8 divide-y rounded-[10px] border">
          {figures.map((f) => (
            <li key={f.id}>
              <Link
                href={`/collection/${f.id}/edit`}
                className="flex items-center gap-4 px-4 py-3 hover:bg-muted"
              >
                <div className="size-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                  {f.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element -- signed URL
                    <img src={f.photo_url} alt="" className="size-full object-cover" />
                  )}
                </div>
                <span className="flex-1 truncate text-sm font-medium">{f.name}</span>
                <span className="text-xs text-muted-foreground">{STATUS_LABELS[f.status]}</span>
                <span className="w-16 text-right font-mono text-xs">
                  {f.price_paid === null ? "" : `$${Number(f.price_paid).toFixed(2)}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
