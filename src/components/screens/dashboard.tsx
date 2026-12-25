"use client";
import Link from "next/link";
import { useState } from "react";
import { FigureDialog, FriendButton, SeriesBox, useTag } from "@/components/app/pieces";
import { H1, H2 } from "@/components/app/shell";
import { Avatar, Shelf, ShelfItem } from "@/components/figure/shelf";
import { FilmSet } from "@/components/scene/film-set";
import { Button, buttonVariants } from "@/components/ui/button";
import { ME } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

import { Offer } from "./swap";

const more = "font-semibold text-brand-text underline underline-offset-4";
export function DashboardScreen() {
  const { me, myFigs, mySeries, users, friends, swaps, scenes, figs, money, setFriend } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const tag = useTag();
  const have = myFigs.filter((f) => f.status !== "wishlist");
  const want = myFigs.length - have.length;
  const spent = have.reduce((n, f) => n + (f.price ?? 0), 0);
  const offer = swaps.find((w) => w.from !== ME && w.state === "open");
  const film = scenes.find((c) => c.userId !== ME);
  const asks = users.filter((u) => friends[u.id] === "incoming");
  return (
    <div className="space-y-12">
      <section>
        <h1 className={H1}>Hello, {me.name}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          <b className="text-foreground">
            {have.length} {have.length === 1 ? "figure" : "figures"}
          </b>{" "}
          on your shelf, <b className="text-foreground">{want}</b> still wanted, and{" "}
          <b className="text-foreground">{money(spent)}</b> spent. Only you can see the last number.
        </p>
        <div className="mt-7 mb-3 flex items-baseline justify-between">
          <h2 className={H2}>Newest on your shelf</h2>
          <Link href="/collection" className={more}>
            See all
          </Link>
        </div>
        {!have.length && (
          <div className="rounded-lg bg-wall p-8">
            <p className="text-xl font-bold">Your shelf is empty</p>
            <p className="mt-1 mb-5 text-muted-foreground">
              Take a photo of one figure and put it up. That is all it takes to start.
            </p>
            <Link href="/collection/new" className={buttonVariants()}>
              Add your first figure
            </Link>
          </div>
        )}
        {have.length > 0 && (
          <Shelf>
            {have.slice(0, 5).map((f, i) => (
              <ShelfItem
                key={f.id}
                fig={f}
                tag={tag(f)}
                onClick={() => setOpen(f.id)}
                className={i === 4 ? "max-xl:hidden" : i === 3 ? "sm:max-lg:hidden" : ""}
              />
            ))}
          </Shelf>
        )}
      </section>
      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className={H2}>Your series</h2>
          <Link href="/series" className={more}>
            See all
          </Link>
        </div>
        {!mySeries.length && (
          <p className="rounded-lg bg-wall p-8 text-lg">
            No series yet.{" "}
            <Link href="/series" className={more}>
              Make one
            </Link>{" "}
            to see which figures are missing.
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mySeries.slice(0, 3).map((s) => (
            <SeriesBox key={s.id} s={s} />
          ))}
        </div>
      </section>
      <section className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {offer ? (
            <>
              <h2 className={cn(H2, "mb-4")}>On your swap table</h2>
              <Offer swap={offer} />
            </>
          ) : (
            <>
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className={H2}>Playing on the street</h2>
                <Link href="/street" className={more}>
                  Go there
                </Link>
              </div>
              {film ? (
                <div className="@container">
                  <FilmSet {...film} figs={figs} />
                </div>
              ) : (
                <p className="rounded-lg bg-wall p-8 text-lg">
                  Nothing is playing yet.{" "}
                  <Link href="/scenes" className={more}>
                    Make the first scene
                  </Link>
                </p>
              )}
            </>
          )}
        </div>
        <div>
          <h2 className={H2}>At your door</h2>
          {asks.length === 0 ? (
            <p className="mt-3 text-muted-foreground">
              Nobody is knocking right now. Go and knock on the street.
            </p>
          ) : (
            asks.map((u) => (
              <div key={u.id} className="mt-4 rounded-lg bg-wall p-4">
                <Link href={`/u/${u.username}`} className="flex items-center gap-3">
                  <Avatar figure={u.avatar} size={52} />
                  <span>
                    <b>{u.name}</b>
                    <span className="block text-muted-foreground">knocked. {u.bio}</span>
                  </span>
                </Link>
                <div className="mt-4 flex gap-2">
                  <FriendButton userId={u.id} />
                  <Button variant="ghost" onClick={() => setFriend(u.id, "none")}>
                    Not now
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      <FigureDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}
