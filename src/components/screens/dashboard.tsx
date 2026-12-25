"use client";
import Link from "next/link";
import { useState } from "react";
import { FigureDialog, FriendButton, PostCard, SeriesBox, useTag } from "@/components/app/pieces";
import { H1, H2 } from "@/components/app/shell";
import { Avatar, Shelf, ShelfItem } from "@/components/figure/shelf";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

const more = "font-semibold text-brand-text underline underline-offset-4";
export function DashboardScreen() {
  const { me, myFigs, mySeries, users, friends, posts, money, setFriend } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const tag = useTag();
  const have = myFigs.filter((f) => f.status !== "wishlist");
  const want = myFigs.length - have.length;
  const spent = have.reduce((n, f) => n + (f.price ?? 0), 0);
  const asks = users.filter((u) => friends[u.id] === "incoming");
  return (
    <div className="space-y-12">
      <section>
        <h1 className={H1}>Hello, {me.name}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          <b className="text-foreground">{have.length} {have.length === 1 ? "figure" : "figures"}</b> on your shelf, <b className="text-foreground">{want}</b> still wanted, and <b className="text-foreground">{money(spent)}</b> spent. Only you can see the last number.
        </p>
        <div className="mt-7 mb-3 flex items-baseline justify-between"><h2 className={H2}>Newest on your shelf</h2><Link href="/collection" className={more}>See all</Link></div>
        <Shelf>{have.slice(0, 5).map((f, i) => <ShelfItem key={f.id} fig={f} tag={tag(f)} onClick={() => setOpen(f.id)} className={i === 4 ? "max-xl:hidden" : i === 3 ? "sm:max-lg:hidden" : ""} />)}</Shelf>
      </section>
      <section>
        <div className="mb-4 flex items-baseline justify-between"><h2 className={H2}>Your series</h2><Link href="/series" className={more}>See all</Link></div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{mySeries.slice(0, 3).map((s) => <SeriesBox key={s.id} s={s} />)}</div>
      </section>
      <section className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-4 flex items-baseline justify-between"><h2 className={H2}>From your friends</h2><Link href="/community" className={more}>Open community</Link></div>
          <PostCard post={posts.find((p) => p.userId !== "me")!} onOpen={setOpen} />
        </div>
        <div>
          <h2 className={H2}>Friend requests</h2>
          {asks.length === 0 ? <p className="mt-3 text-muted-foreground">No requests right now. Find collectors in the community.</p> : asks.map((u) => (
            <div key={u.id} className="mt-4 rounded-lg bg-wall p-4">
              <Link href={`/u/${u.username}`} className="flex items-center gap-3"><Avatar figure={u.avatar} size={52} /><span><b>{u.name}</b><span className="block text-muted-foreground">{u.bio}</span></span></Link>
              <div className="mt-4 flex gap-2"><FriendButton userId={u.id} /><Button variant="ghost" onClick={() => setFriend(u.id, "none")}>Not now</Button></div>
            </div>
          ))}
        </div>
      </section>
      <FigureDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}
