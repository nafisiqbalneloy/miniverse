"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setSeriesPublic } from "@/lib/social-actions";
import { createSeries, deleteSeries, updateSeries } from "@/lib/series-actions";
import { cn } from "@/lib/utils";
import type { SeriesProgress } from "@/lib/series";
import { seriesSchema, type SeriesValues } from "@/lib/validation/series";

const toNumberOrNull = (v: unknown) => {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return v;
  const t = String(v).trim();
  return t === "" ? null : Number(t);
};

function ShareToggle({ id, initial }: { id: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  async function change(next: boolean) {
    setOn(next);
    const r = await setSeriesPublic(id, next);
    if (!r.ok) {
      setOn(!next);
      toast.error(r.error);
    } else {
      toast.success(next ? "Series shown on your public profile." : "Series hidden from your public profile.");
    }
  }
  return (
    <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
      <Label htmlFor={`share-${id}`} className="text-xs text-muted-foreground">
        Show on my public profile
      </Label>
      <Switch id={`share-${id}`} checked={on} onCheckedChange={change} />
    </div>
  );
}

function SeriesForm({
  id,
  defaults,
  onDone,
}: {
  id?: string;
  defaults: SeriesValues;
  onDone: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SeriesValues>({ resolver: zodResolver(seriesSchema), defaultValues: defaults });

  async function onSubmit(values: SeriesValues) {
    setError(null);
    const r = id ? await updateSeries(id, values) : await createSeries(values);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    toast.success(id ? "Series updated." : "Series added.");
    onDone();
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-[10px] border p-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem_8rem]">
        <div className="space-y-1.5">
          <Label htmlFor={`name-${id ?? "new"}`}>Series name</Label>
          <Input id={`name-${id ?? "new"}`} className="h-10" placeholder="Space Patrol" aria-invalid={Boolean(errors.name)} {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`total-${id ?? "new"}`}>Figures in series</Label>
          <Input id={`total-${id ?? "new"}`} type="number" inputMode="numeric" className="h-10 font-mono" placeholder="12" aria-invalid={Boolean(errors.total_count)} {...register("total_count", { setValueAs: toNumberOrNull })} />
          {errors.total_count && <p className="text-xs text-destructive">{errors.total_count.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`year-${id ?? "new"}`}>Year</Label>
          <Input id={`year-${id ?? "new"}`} type="number" inputMode="numeric" className="h-10 font-mono" placeholder="2019" aria-invalid={Boolean(errors.year)} {...register("year", { setValueAs: toNumberOrNull })} />
          {errors.year && <p className="text-xs text-destructive">{errors.year.message}</p>}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {id ? "Save" : "Add series"}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function SeriesManager({ items }: { items: SeriesProgress[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  async function remove(p: SeriesProgress) {
    if (!window.confirm(`Delete ${p.series.name}? Its figures stay in your collection.`)) return;
    const r = await deleteSeries(p.series.id);
    if (r.ok) {
      toast.success("Series deleted.");
      router.refresh();
    } else toast.error(r.error);
  }

  return (
    <div className="mt-6 space-y-4">
      {adding ? (
        <SeriesForm defaults={{ name: "", total_count: 12, year: null }} onDone={() => setAdding(false)} />
      ) : (
        <Button onClick={() => setAdding(true)}>
          <Plus className="size-4" /> New series
        </Button>
      )}

      {items.length === 0 && !adding && (
        <div className="rounded-[10px] border border-dashed p-10">
          <h2 className="font-pixel text-xl">No series yet</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            A series is a set you are collecting, like a 12-figure wave. Enter its name and size, then pick it when you add figures.
          </p>
        </div>
      )}

      <ul className="grid gap-4 lg:grid-cols-2">
        {items.map((p) =>
          editing === p.series.id ? (
            <li key={p.series.id} className="lg:col-span-2">
              <SeriesForm
                id={p.series.id}
                defaults={{ name: p.series.name, total_count: p.series.total_count, year: p.series.year }}
                onDone={() => setEditing(null)}
              />
            </li>
          ) : (
            <li key={p.series.id} className="rounded-[10px] border bg-card p-4 transition-colors duration-150 hover:border-primary/50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-medium">{p.series.name}</h2>
                  {p.series.year && <p className="font-mono text-xs text-muted-foreground">{p.series.year}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <span className="mr-2 text-right leading-none">
                    <span className="font-pixel text-2xl">{p.owned}</span>
                    <span className="text-xs text-muted-foreground"> owned, {Math.max(0, p.total - p.owned)} to find</span>
                  </span>
                  <Button size="icon-sm" variant="ghost" aria-label={`Edit ${p.series.name}`} onClick={() => setEditing(p.series.id)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" aria-label={`Delete ${p.series.name}`} onClick={() => remove(p)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div
                role="progressbar"
                aria-label={`${p.series.name} completion`}
                aria-valuenow={p.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
              >
                <div className={cn("h-full rounded-full transition-[width] duration-150", p.complete ? "bg-success" : "bg-primary")} style={{ width: `${p.percent}%` }} />
              </div>

              <div className="mt-3 text-sm">
                {p.complete ? (
                  <p className="font-medium text-success">Complete. Nothing missing.</p>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground">Missing</p>
                    <ul className="mt-1 space-y-0.5">
                      {p.missingNamed.map((n) => (
                        <li key={n}>{n} <span className="text-xs text-muted-foreground">(wishlist)</span></li>
                      ))}
                      {p.missingUnnamed > 0 && (
                        <li className="text-muted-foreground">
                          + {p.missingUnnamed} unnamed {p.missingUnnamed === 1 ? "figure" : "figures"}
                        </li>
                      )}
                    </ul>
                  </>
                )}
              </div>
              <ShareToggle id={p.series.id} initial={p.series.is_public} />
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
