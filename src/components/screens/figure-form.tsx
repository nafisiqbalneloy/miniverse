"use client";
import { Camera } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { H1 } from "@/components/app/shell";
import { Figure } from "@/components/figure/shelf";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CONDITION_LABEL, STATUS_LABEL, type Condition, type Status } from "@/lib/model";
import { FIGURES, figureSrc, type FigureKey } from "@/lib/figure/specs";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { SELECT } from "./collection";

/** Shrinks a phone photo so it is quick to load. */
async function readPhoto(file: File) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.82, 0.65, 0.45]) {
    const url = c.toDataURL("image/jpeg", q);
    if (url.length < 900_000) return url;
  }
  throw new Error("too big");
}
const field = "block space-y-1.5 font-medium";

export function FigureForm({ id }: { id?: string }) {
  const { myFigs, mySeries, saveFig, currency } = useStore();
  const router = useRouter();
  const old = myFigs.find((f) => f.id === id);
  const [f, setF] = useState({
    name: old?.name ?? "",
    seriesId: old?.seriesId ?? "",
    status: old?.status ?? ("owned" as Status),
    condition: old?.condition ?? ("complete" as Condition),
    price: old?.price?.toString() ?? "",
    pricePublic: old?.pricePublic ?? false,
    note: old?.note ?? "",
    photo: old?.photo,
    figure: old?.figure ?? ("comet" as FigureKey),
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<typeof f>) => setF((v) => ({ ...v, ...p }));
  if (id && !old)
    return (
      <div>
        <h1 className={H1}>This figure is not on your shelf</h1>
        <Link href="/collection" className={cn(buttonVariants(), "mt-6")}>
          Back to your collection
        </Link>
      </div>
    );

  async function pick(file?: File) {
    if (!file) return;
    try {
      set({ photo: await readPhoto(file) });
    } catch {
      toast.error("That file could not be read. Choose a JPG, PNG or WebP photo.");
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = f.name.trim();
    if (busy) return;
    if (!name) {
      setError("Give the figure a name.");
      document.getElementById("fig-name")?.focus();
      return;
    }
    const price = f.price.trim() === "" ? null : Number(f.price);
    setBusy(true);
    const ok = await saveFig({
      ...f,
      id,
      name,
      price: price !== null && price >= 0 ? price : null,
      seriesId: f.seriesId || null,
      note: f.note.trim(),
    });
    setBusy(false);
    if (!ok) return;
    toast.success(id ? "Changes saved." : `${name} added to your shelf.`);
    router.push("/collection");
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[1fr_1.2fr] lg:gap-x-14"
    >
      <h1 className={cn(H1, "lg:col-span-2")}>{id ? "Edit figure" : "Add a figure"}</h1>
      <div className="order-2">
        <div className="space-y-5">
          <label className={field}>
            Name
            <Input
              id="fig-name"
              value={f.name}
              maxLength={80}
              aria-invalid={!!error}
              aria-describedby={error ? "fig-error" : undefined}
              onChange={(e) => {
                set({ name: e.target.value });
                setError("");
              }}
              className="h-12 text-base"
            />
            {error && (
              <span id="fig-error" className="block text-destructive">
                {error}
              </span>
            )}
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={field}>
              Series
              <select
                id="fig-series"
                value={f.seriesId}
                onChange={(e) => set({ seriesId: e.target.value })}
                className={cn(SELECT, "block h-12 w-full")}
              >
                <option value="">No series</option>
                {mySeries.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={field}>
              Condition
              <select
                id="fig-condition"
                value={f.condition}
                onChange={(e) => set({ condition: e.target.value as Condition })}
                className={cn(SELECT, "block h-12 w-full")}
              >
                {Object.entries(CONDITION_LABEL).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset>
            <legend className="mb-1.5 font-medium">Status</legend>
            <div className="grid grid-cols-3 rounded-lg bg-secondary p-1">
              {Object.entries(STATUS_LABEL).map(([v, t]) => (
                <label
                  key={v}
                  className={cn(
                    "grid h-11 cursor-pointer place-items-center rounded-md font-medium has-focus-visible:outline-3 has-focus-visible:outline-ring",
                    f.status === v && "bg-background shadow-xs",
                  )}
                >
                  <input
                    type="radio"
                    name="status"
                    className="sr-only"
                    checked={f.status === v}
                    onChange={() => set({ status: v as Status })}
                  />
                  {t}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid items-end gap-5 sm:grid-cols-2">
            <label className={field}>
              Price you paid ({currency})
              <Input
                id="fig-price"
                type="number"
                min="0"
                inputMode="decimal"
                value={f.price}
                onChange={(e) => set({ price: e.target.value })}
                className="h-12 text-base"
              />
            </label>
            <label className="flex h-12 items-center gap-3">
              <Switch checked={f.pricePublic} onCheckedChange={(v) => set({ pricePublic: v })} />
              {f.pricePublic ? "Visitors can see the price" : "Only you see the price"}
            </label>
          </div>
          <label className={field}>
            Its story
            <textarea
              id="fig-note"
              rows={3}
              maxLength={300}
              value={f.note}
              onChange={(e) => set({ note: e.target.value })}
              placeholder="Where you found it, what is missing"
              className="block w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base font-normal"
            />
          </label>
          <div className="flex gap-2 pt-2">
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? "Saving" : id ? "Save changes" : "Add to shelf"}
            </Button>
            <Link href="/collection" className={buttonVariants({ variant: "ghost", size: "lg" })}>
              Cancel
            </Link>
          </div>
        </div>
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <label
          className="shelf block cursor-pointer rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-ring"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void pick(e.dataTransfer.files[0]);
          }}
        >
          <span className="shelf-cell">
            <span className="shelf-stand h-60 pt-6 lg:h-[26rem]">
              <Figure fig={{ ...f }} className={f.photo ? "h-[88%]" : "h-full"} />
            </span>
            <span className="shelf-board block">
              <span className="shelf-tag">{f.name.trim() || "New figure"}</span>
            </span>
          </span>
          <span className="flex h-14 items-center justify-center gap-2 bg-sun font-semibold text-ink">
            <Camera className="size-5" aria-hidden />
            {f.photo ? "Change photo" : "Add a photo"}
          </span>
          <input
            id="fig-photo"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {!f.photo && (
          <div className="mt-4" role="group" aria-label="Stand-in">
            <p className="mb-1.5 font-medium">No photo yet? Pick a stand-in</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(Object.keys(FIGURES) as FigureKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-label={k}
                  aria-pressed={f.figure === k}
                  onClick={() => set({ figure: k })}
                  className={cn(
                    "flex h-20 w-16 shrink-0 items-end justify-center overflow-hidden rounded-md border-2 border-transparent bg-wall",
                    f.figure === k && "border-primary",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- small local picture */}
                  <img src={figureSrc(k)} alt="" className="h-[92%]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
