"use client";
import { Heart, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FigureDialog, FriendButton, SeriesBox, useTag } from "@/components/app/pieces";
import { H2 } from "@/components/app/shell";
import { Avatar, Shelf, ShelfItem } from "@/components/figure/shelf";
import { Button, buttonVariants } from "@/components/ui/button";
import { ME } from "@/lib/demo";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProfileScreen({ username }: { username: string }) {
  const { users, figs, series, following, follow, likedShelves, likeShelf } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const tag = useTag();
  const u = users.find((x) => x.username === username);
  if (!u) return <div><h1 className="text-3xl font-extrabold">No collector here</h1><p className="mt-2 mb-6 text-muted-foreground">Check the username, or look for them in the community.</p><Link href="/community" className={buttonVariants()}>Find collectors</Link></div>;
  const mine = u.id === ME;
  const list = figs.filter((f) => f.ownerId === u.id);
  const sets = series.filter((s) => s.ownerId === u.id);
  const liked = likedShelves.includes(u.id);
  const fol = following.includes(u.id);
  return (
    <div className="space-y-12">
      <section className="flex flex-col gap-6 rounded-xl bg-[radial-gradient(90%_160%_at_12%_110%,#d9500f,#5b220a_45%,#1a0d06_80%)] p-6 text-white sm:flex-row sm:items-center sm:p-9">
        <Avatar figure={u.avatar} size={132} className="ring-6 ring-white/20" />
        <div className="flex-1">
          <h1 className="text-[clamp(2.4rem,5vw,3.8rem)] leading-none font-extrabold tracking-[-0.03em]">{u.name}</h1>
          <p className="mt-2 text-white/80">@{u.username}</p>
          <p className="mt-3 max-w-lg text-lg">{u.bio}</p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1"><span><b>{list.filter((f) => f.status !== "wishlist").length}</b> figures</span><span><b>{u.followers + (fol && !mine ? 1 : 0)}</b> followers</span><span><b>{u.collectionLikes + (liked ? 1 : 0)}</b> shelf likes</span></p>
        </div>
        <div className="flex flex-wrap gap-2 sm:max-w-48 sm:flex-col sm:items-stretch [&>*]:bg-white [&>*]:text-ink [&>*]:hover:bg-sun">
          {mine ? <Link href="/settings" className={buttonVariants({ variant: "secondary" })}><Pencil /> Edit profile</Link> : <>
            <FriendButton userId={u.id} />
            <Button variant="secondary" aria-pressed={liked} onClick={() => likeShelf(u.id)}><Heart className={cn(liked && "fill-coral text-coral")} /> {liked ? "Shelf liked" : "Like shelf"}</Button>
            <Button variant="secondary" aria-pressed={fol} onClick={() => follow(u.id)}>{fol ? "Following" : "Follow"}</Button>
          </>}
        </div>
      </section>
      <section><h2 className={cn(H2, "mb-4")}>{mine ? "Your shelf" : `${u.name}'s shelf`}</h2><Shelf>{list.map((f) => <ShelfItem key={f.id} fig={f} tag={tag(f)} onClick={() => setOpen(f.id)} />)}</Shelf></section>
      {sets.length > 0 && <section><h2 className={cn(H2, "mb-4")}>Series</h2><div className="grid gap-4 md:grid-cols-2">{sets.map((s) => <SeriesBox key={s.id} s={s} />)}</div></section>}
      <FigureDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}
