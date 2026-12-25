"use client";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FigureDialog, FriendButton, SeriesBox, useTag } from "@/components/app/pieces";
import { H2 } from "@/components/app/shell";
import { Shelf, ShelfItem } from "@/components/figure/shelf";
import { FilmSet } from "@/components/scene/film-set";
import { Glass, LampButton } from "@/components/street/house";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ME, type Bundle } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
export function ProfileScreen({ username, found }: { username: string; found: Bundle }) {
  const { users, figs, series, scenes, notes, addNote, removeNote, lit, absorb } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState("");
  const tag = useTag();
  useEffect(() => absorb(found), [found, absorb]);
  const u = users.find((x) => x.username === username);
  if (!u && found.users.length) return null; // arrives in the next moment
  if (!u)
    return (
      <div>
        <h1 className="text-3xl font-extrabold">This window is dark</h1>
        <p className="mt-2 mb-6 text-muted-foreground">
          No collector has that name. Check the spelling, or look along the street.
        </p>
        <Link href="/street" className={buttonVariants()}>
          Go to the street
        </Link>
      </div>
    );
  const mine = u.id === ME;
  if (u.closed && !mine)
    return (
      <div>
        <h1 className="text-3xl font-extrabold">{u.name} closed the curtains</h1>
        <p className="mt-2 mb-6 text-muted-foreground">This window is private right now.</p>
        <FriendButton userId={u.id} />
      </div>
    );
  const list = figs.filter((f) => f.ownerId === u.id);
  const sets = series.filter((s) => s.ownerId === u.id);
  const films = scenes.filter((c) => c.userId === u.id);
  const on = lit.includes(u.id);
  const lamps = u.lamps + (on ? 1 : 0);
  const stuck = notes.filter((n) => n.on === u.id);
  return (
    <div className="space-y-12">
      <section
        className="house grid gap-7 px-5 py-7 sm:px-9 lg:grid-cols-[1fr_1.35fr] lg:items-center"
        style={{ "--w": u.wall } as React.CSSProperties}
      >
        <div className="lg:order-2">
          <Glass
            figs={list.filter((f) => f.status !== "wishlist").slice(0, 6)}
            lamps={lamps + (on ? 25 : 0)}
            className="h-80 sm:h-96"
          />
        </div>
        <div>
          <h1 className="sign text-[clamp(3rem,8vw,5.5rem)] leading-none">{u.name}</h1>
          <p className="mt-4 max-w-md text-lg">{u.bio}</p>
          <div className="mt-5 flex items-end gap-3">
            <span className="lamp" data-on={on || mine} />
            <p className="leading-tight">
              <b className="text-xl">{lamps}</b> lamps lit at this window
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {mine ? (
              <Link href="/settings" className={buttonVariants()}>
                <Pencil /> Change your sign
              </Link>
            ) : (
              <>
                <LampButton user={u} />
                <FriendButton userId={u.id} />
              </>
            )}
          </div>
        </div>
      </section>
      <section>
        <h2 className={H2}>Notes on the glass</h2>
        <div className="mt-5 flex flex-wrap items-start gap-4">
          {stuck.map((n, i) => (
            <p key={n.id} className={cn("note w-56 !text-base", TILT[i % 4])}>
              <b className="block">{n.fromName}</b>
              {n.text}
              {(mine || n.from === ME) && (
                <button
                  type="button"
                  onClick={() => void removeNote(n.id)}
                  className="mt-2 block text-sm underline underline-offset-2"
                >
                  Take down
                </button>
              )}
            </p>
          ))}
          {!stuck.length && <p className="text-muted-foreground">No notes yet.</p>}
        </div>
        {!mine && (
          <form
            className="mt-6 flex max-w-lg gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) {
                void addNote(u.id, text.trim());
                setText("");
              }
            }}
          >
            <Input
              id="note"
              value={text}
              maxLength={120}
              onChange={(e) => setText(e.target.value)}
              aria-label={`Note for ${u.name}`}
              placeholder={`Leave ${u.name} a note`}
              className="h-11 text-base"
            />
            <Button type="submit" variant="secondary" disabled={!text.trim()}>
              Stick it on
            </Button>
          </form>
        )}
      </section>
      {films.length > 0 && (
        <section>
          <h2 className={cn(H2, "mb-4")}>{mine ? "Playing in your window" : "Playing here"}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {films.map((c) => (
              <div key={c.id} className="@container">
                <FilmSet {...c} figs={figs} />
              </div>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2 className={cn(H2, "mb-4")}>{mine ? "Your shelf" : `${u.name}'s shelf`}</h2>
        {!list.length && (
          <p className="rounded-lg bg-wall p-8 text-lg">
            {mine ? "Your shelf is empty. Add your first figure." : "Nothing on the shelf yet."}
          </p>
        )}
        <Shelf>
          {list.map((f) => (
            <ShelfItem key={f.id} fig={f} tag={tag(f)} onClick={() => setOpen(f.id)} />
          ))}
        </Shelf>
      </section>
      {sets.length > 0 && (
        <section>
          <h2 className={cn(H2, "mb-4")}>Series</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {sets.map((s) => (
              <SeriesBox key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}
      <FigureDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}
