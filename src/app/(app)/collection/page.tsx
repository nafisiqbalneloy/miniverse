import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CollectionView } from "@/components/minifigs/collection-view";
import { buttonVariants } from "@/components/ui/button";
import { listMinifigs, listSeries } from "@/lib/minifigs/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Collection" };

export default async function CollectionPage() {
  const [figures, series] = await Promise.all([listMinifigs(), listSeries()]);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-pixel text-3xl tracking-tight">Collection</h1>
        <Link href="/collection/new" className={cn(buttonVariants({ size: "lg" }), "h-9")}>
          <Plus className="size-4" /> Add figure
        </Link>
      </div>
      <CollectionView figures={figures} series={series} />
    </div>
  );
}
