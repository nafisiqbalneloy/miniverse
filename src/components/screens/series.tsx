"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SeriesBox } from "@/components/app/pieces";
import { H1 } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SERIES_COLORS } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function SeriesScreen() {
  const { mySeries, addSeries, removeSeries } = useStore();
  const [adding, setAdding] = useState(false);
  const [s, setS] = useState({ name: "", total: "5", color: SERIES_COLORS[0] });
  const total = Math.floor(Number(s.total));
  const ok = s.name.trim() !== "" && total >= 1 && total <= 200;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className={H1}>Your series</h1>
        {!adding && (
          <Button onClick={() => setAdding(true)}>
            <Plus /> New series
          </Button>
        )}
      </div>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        Group figures any way you like: a film, a comic, a wave from one year. Shadows are the ones you still
        need.
      </p>
      {adding && (
        <form
          className="mt-6 grid gap-4 rounded-lg bg-wall p-5 sm:grid-cols-[1fr_9rem_auto] sm:items-end"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!ok) return;
            setAdding(false);
            if (await addSeries({ name: s.name.trim(), total, color: s.color }))
              toast.success(`${s.name.trim()} created.`);
            setS({ name: "", total: "5", color: SERIES_COLORS[0] });
          }}
        >
          <label className="font-medium">
            Name
            <Input
              id="series-name"
              autoFocus
              maxLength={60}
              value={s.name}
              onChange={(e) => setS({ ...s, name: e.target.value })}
              placeholder="Marvel, DC, Harry Potter"
              className="mt-1.5 h-12 bg-background text-base"
            />
          </label>
          <label className="font-medium">
            How many
            <Input
              id="series-total"
              type="number"
              min="1"
              max="200"
              value={s.total}
              onChange={(e) => setS({ ...s, total: e.target.value })}
              className="mt-1.5 h-12 bg-background text-base"
            />
          </label>
          <div className="flex h-12 items-center gap-1" role="group" aria-label="Box colour">
            {SERIES_COLORS.map((c, i) => (
              <button
                key={c}
                type="button"
                aria-label={`Colour ${i + 1}`}
                aria-pressed={s.color === c}
                onClick={() => setS({ ...s, color: c })}
                className={cn(
                  "size-10 rounded-md border-2 border-transparent",
                  s.color === c && "border-foreground",
                )}
                style={{ background: c }}
              />
            ))}
          </div>
          <div className="flex gap-2 sm:col-span-3">
            <Button type="submit" disabled={!ok}>
              Create series
            </Button>
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      {!mySeries.length && !adding && (
        <p className="mt-7 rounded-lg bg-wall p-8 text-lg">
          No series yet. Make one, then pick it when you add a figure.
        </p>
      )}
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {mySeries.map((x) => (
          <SeriesBox
            key={x.id}
            s={x}
            action={
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${x.name}`}
                onClick={() =>
                  toast(`Delete ${x.name}? Its figures stay on your shelf.`, {
                    duration: 10000,
                    action: { label: "Delete", onClick: () => void removeSeries(x.id) },
                  })
                }
              >
                <Trash2 className="size-5" />
              </Button>
            }
          />
        ))}
      </div>
    </div>
  );
}
