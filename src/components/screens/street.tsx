"use client";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { H1, H2 } from "@/components/app/shell";
import { FilmSet } from "@/components/scene/film-set";
import { House } from "@/components/street/house";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ME } from "@/lib/model";
import { findWindows } from "@/lib/server/actions";
import { useStore } from "@/lib/store";

export function StreetScreen() {
  const { users, scenes, figs, absorb } = useStore();
  const [q, setQ] = useState("");
  const road = useRef<HTMLDivElement>(null);
  // the busiest windows are here already; a search also looks at everyone else
  useEffect(() => {
    if (!q.trim()) return;
    const t = setTimeout(
      () =>
        void findWindows(q)
          .then((b) => b && absorb(b))
          .catch(() => {}),
      350,
    );
    return () => clearTimeout(t);
  }, [q, absorb]);
  const walk = (d: number) =>
    road.current?.scrollBy({
      left: d * 380,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  const others = users.some((u) => u.id !== ME && !u.closed);
  const films = scenes.filter((c) => c.userId !== ME && users.some((u) => u.id === c.userId));
  const list = [...users.filter((u) => u.id !== ME && !u.closed), ...users.filter((u) => u.id === ME)].filter(
    (u) => `${u.name} ${u.username}`.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={H1}>The street</h1>
          <p className="mt-2 max-w-xl text-lg text-muted-foreground">
            Every collector has a window here. Walk past, light a lamp at the ones you love, or knock to
            become friends.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="find-window"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Find a window"
            placeholder="Find a window"
            className="h-11 pl-9 text-base"
          />
        </div>
      </div>
      <div className="street mt-7 -mx-4 sm:mx-0 sm:rounded-lg">
        <span className="street-moon" />
        <span className="street-far" />
        <div
          ref={road}
          className="flex snap-x snap-mandatory items-end gap-7 overflow-x-auto px-6 pt-16 pb-14 sm:snap-proximity sm:px-10"
          tabIndex={0}
          role="group"
          aria-label="Windows on the street"
        >
          {list.map((u) => (
            <House key={u.id} user={u} />
          ))}
          {!list.length && <p className="py-32 text-lg text-white">No window has that name.</p>}
        </div>
        <div className="absolute right-4 bottom-2 flex gap-1 max-sm:hidden">
          <Button size="icon" variant="ghost" aria-label="Walk left" onClick={() => walk(-1)}>
            <ChevronLeft className="size-6" />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Walk right" onClick={() => walk(1)}>
            <ChevronRight className="size-6" />
          </Button>
        </div>
      </div>
      {!others && !q && (
        <div className="mt-6 rounded-lg bg-wall p-6">
          <p className="text-xl font-bold">Yours is the first window on this street</p>
          <p className="mt-1 mb-4 text-muted-foreground">
            Send the address to another collector and they get the window next door.
          </p>
          <Button
            onClick={() => {
              void navigator.clipboard.writeText(location.origin).then(
                () => toast.success("Address copied."),
                () => toast(location.origin),
              );
            }}
          >
            Copy the address
          </Button>
        </div>
      )}
      {films.length > 0 && (
        <section className="mt-12">
          <h2 className={H2}>Playing tonight</h2>
          <p className="mt-1 mb-5 text-muted-foreground">Scenes other collectors made with their figures.</p>
          <div className="grid gap-6 md:grid-cols-2">
            {films.map((c) => {
              const u = users.find((x) => x.id === c.userId)!;
              return (
                <Link key={c.id} href={`/u/${u.username}`} className="@container block">
                  <FilmSet {...c} figs={figs} />
                  <p className="mt-2">
                    A scene by <b>{u.name}</b>
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
