"use client";
import Link from "next/link";
import { useState } from "react";
import { FigureDialog, FriendButton, PostCard } from "@/components/app/pieces";
import { H1, H2 } from "@/components/app/shell";
import { Avatar } from "@/components/figure/shelf";
import { Input } from "@/components/ui/input";
import { ME } from "@/lib/demo";
import { useStore } from "@/lib/store";

export function CommunityScreen() {
  const { posts, users, figs } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const people = users.filter((u) => u.id !== ME && `${u.name} ${u.username}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div>
      <h1 className={H1}>Community</h1>
      <div className="mt-7 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <section className="lg:order-2" aria-label="Collectors">
          <h2 className={H2}>Find collectors</h2>
          <Input id="people" type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search collectors" placeholder="Name or username" className="mt-4 h-11 text-base" />
          <ul className="mt-2 divide-y">
            {people.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 py-4">
                <Link href={`/u/${u.username}`} className="flex min-w-40 flex-1 items-center gap-3"><Avatar figure={u.avatar} size={48} /><span><b className="block">{u.name}</b><span className="text-sm text-muted-foreground">{figs.filter((f) => f.ownerId === u.id && f.status !== "wishlist").length} figures</span></span></Link>
                <FriendButton userId={u.id} />
              </li>
            ))}
            {!people.length && <li className="py-4 text-muted-foreground">No collector has that name.</li>}
          </ul>
        </section>
        <section className="space-y-6" aria-label="Posts">{posts.map((p) => <PostCard key={p.id} post={p} onOpen={setOpen} />)}</section>
      </div>
      <FigureDialog id={open} onClose={() => setOpen(null)} />
    </div>
  );
}
