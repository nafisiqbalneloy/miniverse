"use client";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { H1, H2 } from "@/components/app/shell";
import { Figure } from "@/components/figure/shelf";
import { BACKDROPS, FilmSet } from "@/components/scene/film-set";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ME, type Actor, type Backdrop } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const SPOTS = [
  { x: 0.5, z: 0.9 },
  { x: 0.22, z: 0.4 },
  { x: 0.79, z: 0.4 },
  { x: 0.36, z: 0.1 },
];
export function SceneScreen({ start }: { start?: string }) {
  const { myFigs, scenes, addScene, removeScene, me } = useStore();
  const have = myFigs.filter((f) => f.status !== "wishlist");
  const [title, setTitle] = useState("");
  const [backdrop, setBackdrop] = useState<Backdrop>("sunset");
  const [cast, setCast] = useState<Actor[]>(() => {
    const f = have.find((x) => x.id === start) ?? have[0];
    return f ? [{ figId: f.id, ...SPOTS[0] }] : [];
  });
  const mine = scenes.filter((c) => c.userId === ME);
  const pick = (id: string) =>
    setCast((c) =>
      c.some((a) => a.figId === id)
        ? c.filter((a) => a.figId !== id)
        : c.length < 4
          ? [...c, { figId: id, ...SPOTS[c.length] }]
          : c,
    );
  if (!have.length)
    return (
      <div>
        <h1 className={H1}>Make a scene</h1>
        <p className="mt-3 mb-6 text-lg text-muted-foreground">
          You need at least one figure on your shelf to star in it.
        </p>
        <Link href="/collection/new" className={buttonVariants()}>
          Add figure
        </Link>
      </div>
    );
  return (
    <div>
      <h1 className={H1}>Make a scene</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Drag your figures around. Pull one down to bring it closer.
      </p>
      <div className="mt-6 grid gap-6 *:min-w-0 lg:grid-cols-[1.9fr_1fr]">
        <div className="@container max-lg:-mx-4">
          <FilmSet
            backdrop={backdrop}
            title={title}
            cast={cast}
            figs={have}
            onMove={(id, x, z) => setCast((c) => c.map((a) => (a.figId === id ? { ...a, x, z } : a)))}
          />
        </div>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cast.length) return;
            setTitle("");
            void addScene({ title: title.trim(), backdrop, cast }).then(
              (ok) => ok && toast.success("Your scene is playing in your window."),
            );
          }}
        >
          <label className="block font-medium">
            Film title
            <Input
              id="scene-title"
              value={title}
              maxLength={48}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="It only rains on Friday"
              className="mt-1.5 h-12 text-base"
            />
          </label>
          <div role="group" aria-label="Weather">
            <p className="mb-1.5 font-medium">Weather</p>
            <div className="grid grid-cols-4 gap-2">
              {BACKDROPS.map(([b, t]) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={backdrop === b}
                  onClick={() => setBackdrop(b)}
                  className={cn(
                    "overflow-hidden rounded-md border-2 border-transparent text-sm font-medium",
                    backdrop === b && "border-primary",
                  )}
                >
                  <span className="set block" data-b={b} />
                  <span className="block py-1.5">{t}</span>
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-label="Cast">
            <p className="mb-1.5 font-medium">Cast, up to four</p>
            <div className="flex gap-2 overflow-x-auto pb-2 lg:grid lg:max-h-52 lg:grid-cols-5 lg:overflow-y-auto">
              {have.map((f) => {
                const on = cast.some((a) => a.figId === f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={f.name}
                    onClick={() => pick(f.id)}
                    className={cn(
                      "flex h-20 w-16 shrink-0 items-end justify-center overflow-hidden rounded-md border-2 border-transparent bg-wall lg:w-auto",
                      on && "border-primary",
                    )}
                  >
                    <Figure fig={f} className="h-[92%]" />
                  </button>
                );
              })}
            </div>
          </div>
          <Button type="submit" size="lg" disabled={!cast.length} className="w-full">
            Play it in my window
          </Button>
        </form>
      </div>
      {mine.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className={H2}>Your scenes</h2>
            <Link
              href={`/u/${me.username}`}
              className="font-semibold text-brand-text underline underline-offset-4"
            >
              See your window
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {mine.map((c) => (
              <div key={c.id} className="@container">
                <FilmSet {...c} figs={myFigs} />
                <Button variant="ghost" size="sm" className="mt-1" onClick={() => removeScene(c.id)}>
                  <Trash2 /> Remove scene
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
