"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createMinifig, deleteMinifig, updateMinifig } from "@/lib/minifigs/actions";
import { CONDITION_LABELS, CONDITIONS, STATUS_LABELS, STATUSES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { minifigSchema, type MinifigValues } from "@/lib/validation/minifig";
import { PhotoField } from "./photo-field";
import { StarInput } from "./star-rating";

const NO_SERIES = "none";

/** Number inputs: empty becomes null; typed text becomes a number (NaN fails validation). */
const toNumberOrNull = (v: unknown) => {
  // Also called with the default value (null or a number), not just typed text.
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return v;
  const text = String(v).trim();
  return text === "" ? null : Number(text);
};

interface Props {
  userId: string;
  series: { id: string; name: string }[];
  defaultValues: MinifigValues;
  /** Present when editing an existing figure. */
  figureId?: string;
  photoUrl?: string | null;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-xs text-destructive">
      {message}
    </p>
  );
}

export function MinifigForm({ userId, series, defaultValues, figureId, photoUrl = null }: Props) {
  const router = useRouter();
  const editing = Boolean(figureId);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MinifigValues>({
    resolver: zodResolver(minifigSchema),
    defaultValues,
  });

  const seriesItems = [
    { value: NO_SERIES, label: "No series" },
    ...series.map((s) => ({ value: s.id, label: s.name })),
  ];
  const statusItems = STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }));
  const conditionItems = CONDITIONS.map((c) => ({ value: c, label: CONDITION_LABELS[c] }));

  async function onSubmit(values: MinifigValues) {
    setFormError(null);
    const result = figureId ? await updateMinifig(figureId, values) : await createMinifig(values);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    toast.success(editing ? "Changes saved." : `${values.name} added to your collection.`);
    router.push("/collection");
    router.refresh();
  }

  async function onDelete() {
    if (!figureId) return;
    if (!window.confirm("Delete this figure? This can't be undone.")) return;
    setDeleting(true);
    const result = await deleteMinifig(figureId);
    if (!result.ok) {
      setDeleting(false);
      setFormError(result.error);
      return;
    }
    toast.success("Figure deleted.");
    router.push("/collection");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Controller
        control={control}
        name="photo_path"
        render={({ field }) => (
          <PhotoField
            userId={userId}
            value={field.value}
            initialUrl={photoUrl}
            onChange={field.onChange}
          />
        )}
      />

      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          autoComplete="off"
          placeholder="Comet Pilot"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className="h-10"
          {...register("name")}
        />
        <FieldError id="name-error" message={errors.name?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="series_id">Series</Label>
          <Controller
            control={control}
            name="series_id"
            render={({ field }) => (
              <Select
                items={seriesItems}
                value={field.value || NO_SERIES}
                onValueChange={(v) => field.onChange(v === NO_SERIES ? "" : v)}
              >
                <SelectTrigger id="series_id" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {seriesItems.map((i) => (
                    <SelectItem key={i.value} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {series.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No series yet.{" "}
              <Link href="/series" className="text-brand-text underline-offset-4 hover:underline">
                Create one
              </Link>{" "}
              to group your figures.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="theme">Theme</Label>
          <Input
            id="theme"
            autoComplete="off"
            placeholder="Marvel"
            aria-invalid={Boolean(errors.theme)}
            aria-describedby={errors.theme ? "theme-error" : undefined}
            className="h-10"
            {...register("theme")}
          />
          <FieldError id="theme-error" message={errors.theme?.message} />
          <p className="text-xs text-muted-foreground">
            The kind of figure it is, like Marvel, DC or Star Wars. Optional.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select items={statusItems} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusItems.map((i) => (
                    <SelectItem key={i.value} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="condition">Condition</Label>
          <Controller
            control={control}
            name="condition"
            render={({ field }) => (
              <Select items={conditionItems} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="condition" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {conditionItems.map((i) => (
                    <SelectItem key={i.value} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="year">Year</Label>
          <Input
            id="year"
            type="number"
            inputMode="numeric"
            placeholder="2019"
            aria-invalid={Boolean(errors.year)}
            aria-describedby={errors.year ? "year-error" : undefined}
            className="h-10 font-mono"
            {...register("year", { setValueAs: toNumberOrNull })}
          />
          <FieldError id="year-error" message={errors.year?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="price_paid">Price paid</Label>
          <Input
            id="price_paid"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="5.99"
            aria-invalid={Boolean(errors.price_paid)}
            aria-describedby={errors.price_paid ? "price-error" : undefined}
            className="h-10 font-mono"
            {...register("price_paid", { setValueAs: toNumberOrNull })}
          />
          <FieldError id="price-error" message={errors.price_paid?.message} />
        </div>
      </div>

      <div className="space-y-3 rounded-[10px] border p-4">
        <div>
          <p className="text-sm font-medium">Rating and review</p>
          <p className="text-xs text-muted-foreground">
            Shown on your public profile if you turn it on in Settings. Optional.
          </p>
        </div>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => <StarInput value={field.value} onChange={field.onChange} />}
        />
        <div className="space-y-1.5">
          <Label htmlFor="review">Review</Label>
          <Textarea
            id="review"
            rows={3}
            placeholder="What makes this one special?"
            aria-invalid={Boolean(errors.review)}
            {...register("review")}
          />
          <FieldError id="review-error" message={errors.review?.message} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Private notes</Label>
        <Textarea
          id="notes"
          rows={4}
          placeholder="Where you found it, trade interest. Only you can see this."
          aria-invalid={Boolean(errors.notes)}
          aria-describedby={errors.notes ? "notes-error" : undefined}
          {...register("notes")}
        />
        <FieldError id="notes-error" message={errors.notes?.message} />
      </div>

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" className="h-10" disabled={isSubmitting || deleting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {editing ? "Save changes" : "Add figure"}
        </Button>
        <Link
          href="/collection"
          className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "h-10")}
        >
          Cancel
        </Link>
        {editing && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="ml-auto h-10 text-destructive hover:text-destructive"
            disabled={isSubmitting || deleting}
            onClick={onDelete}
          >
            {deleting && <Loader2 className="size-4 animate-spin" />}
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
