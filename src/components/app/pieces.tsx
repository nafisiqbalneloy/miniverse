"use client";
import { Check, Heart, Lock, Pencil, Trash2, UserCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, Figure } from "@/components/figure/shelf";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CONDITION_LABEL, ME, STATUS_LABEL, type Fig, type Post, type Series } from "@/lib/demo";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** What the line under a figure says. Other people's private prices never show. */
export function useTag() {
  const { money } = useStore();
  return (f: Fig) => {
    const price = f.price !== null && (f.ownerId === ME || f.pricePublic) ? money(f.price) : null;
    if (f.status === "wishlist") return "Wanted";
    if (f.status === "trade") return price ? `For trade, ${price}` : "For trade";
    return price ?? CONDITION_LABEL[f.condition];
  };
}

export function LikeButton({ liked, count, onClick, label }: { liked: boolean; count: number; onClick: () => void; label: string }) {
  return (
    <Button type="button" variant="outline" aria-pressed={liked} aria-label={label} onClick={onClick}>
      <Heart className={cn("size-5", liked && "fill-coral text-coral")} aria-hidden /> {count}
    </Button>
  );
}

export function FriendButton({ userId }: { userId: string }) {
  const { friends, setFriend, users } = useStore();
  const s = friends[userId] ?? "none";
  const name = users.find((u) => u.id === userId)!.name;
  if (s === "incoming") return <Button onClick={() => { setFriend(userId, "friends"); toast.success(`You and ${name} are friends.`); }}><Check /> Accept request</Button>;
  if (s === "friends") return <Button variant="secondary" onClick={() => { setFriend(userId, "none"); toast(`${name} removed from friends.`, { action: { label: "Undo", onClick: () => setFriend(userId, "friends") } }); }}><UserCheck /> Friends</Button>;
  if (s === "sent") return <Button variant="secondary" onClick={() => setFriend(userId, "none")}>Cancel request</Button>;
  return <Button onClick={() => { setFriend(userId, "sent"); toast.success(`Friend request sent to ${name}.`); }}><UserPlus /> Add friend</Button>;
}

export function FigureDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { figs, series, users, money, likeFig, removeFig, setFigs } = useStore();
  const router = useRouter();
  const f = figs.find((x) => x.id === id);
  const mine = f?.ownerId === ME;
  const s = series.find((x) => x.id === f?.seriesId);
  const owner = users.find((u) => u.id === f?.ownerId);
  return (
    <Dialog open={!!f} onOpenChange={(o) => !o && onClose()}>
      {f && (
        <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto p-0 text-base sm:max-w-3xl">
          <div className="grid sm:grid-cols-2">
            <div className="shelf flex flex-col"><div className="shelf-stand h-60 flex-1 pt-8 sm:h-96"><Figure fig={f} alt={f.name} className={f.photo ? "h-[85%]" : "h-full"} /></div><div className="shelf-board !h-5 shrink-0" /></div>
            <div className="flex flex-col p-5 sm:p-7">
              <DialogTitle className="pr-8 text-3xl leading-tight font-extrabold tracking-tight">{f.name}</DialogTitle>
              <DialogDescription className="mt-1 text-base">{mine ? (f.note || "No note yet.") : `On ${owner?.name}'s shelf`}</DialogDescription>
              <dl className="my-5 divide-y border-y [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-2.5 [&_dd]:text-right [&_dd]:font-semibold [&_dt]:text-muted-foreground">
                <div><dt>Series</dt><dd>{s?.name ?? "None"}</dd></div>
                <div><dt>Status</dt><dd>{STATUS_LABEL[f.status]}</dd></div>
                <div><dt>Condition</dt><dd>{CONDITION_LABEL[f.condition]}</dd></div>
                {(mine || f.pricePublic) && f.price !== null && <div><dt>Paid</dt><dd className="flex items-center gap-1.5">{!f.pricePublic && <Lock className="size-3.5" aria-label="Only you see this" />}{money(f.price)}</dd></div>}
              </dl>
              <div className="mt-auto flex flex-wrap gap-2">
                <LikeButton liked={f.liked} count={f.likes} onClick={() => likeFig(f.id)} label={`Like ${f.name}`} />
                {mine && <>
                  <Button variant="secondary" onClick={() => { onClose(); router.push(`/collection/${f.id}/edit`); }}><Pencil /> Edit</Button>
                  <Button variant="ghost" onClick={() => { const at = figs; onClose(); removeFig(f.id); toast(`${f.name} removed.`, { action: { label: "Undo", onClick: () => setFigs(at) } }); }}><Trash2 /> Remove</Button>
                </>}
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function SeriesBox({ s, action }: { s: Series; action?: React.ReactNode }) {
  const { figs } = useStore();
  const own = figs.filter((f) => f.seriesId === s.id && f.status !== "wishlist");
  const want = figs.filter((f) => f.seriesId === s.id && f.status === "wishlist");
  const blank = Math.max(0, s.total - own.length - want.length);
  const left = Math.max(0, s.total - own.length);
  const slots = [...own, ...want, ...Array.from({ length: blank }, () => ({ status: "wishlist" as const, name: "Unknown" }))];
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg text-white" style={{ background: `radial-gradient(75% 75% at 50% 100%, color-mix(in oklab, ${s.color}, #ff9a4d 42%), ${s.color} 75%)` }}>
      <div className="flex items-start justify-between gap-3 p-4 pb-0 sm:p-5 sm:pb-0">
        <div><h3 className="text-xl font-bold tracking-tight">{s.name}</h3><p>{left ? `${own.length} on the shelf, ${left} to find` : "Complete"}</p></div>
        {action}
      </div>
      <div className="mt-auto flex h-36 items-end justify-center overflow-hidden border-b-[12px] border-[#0a0503] px-2 sm:h-44">
        {slots.slice(0, 7).map((f, i) => <Figure key={i} fig={f} className={cn("!w-auto min-w-0 shrink", "photo" in f && f.photo ? "mx-0.5 h-24" : "-mx-1.5 h-full", f.status === "wishlist" && "![filter:brightness(0)] !opacity-40")} />)}
      </div>
    </div>
  );
}

export function PostCard({ post, onOpen }: { post: Post; onOpen: (id: string) => void }) {
  const { users, figs, likePost, comment } = useStore();
  const [text, setText] = useState("");
  const user = users.find((u) => u.id === post.userId)!;
  const fig = figs.find((f) => f.id === post.figId);
  return (
    <article className="overflow-hidden rounded-lg border">
      <div className="flex items-center gap-3 p-4">
        <Link href={`/u/${user.username}`}><Avatar figure={user.avatar} size={44} /></Link>
        <div><Link href={`/u/${user.username}`} className="font-semibold hover:underline">{user.name}</Link><p className="text-sm text-muted-foreground">{post.when}</p></div>
      </div>
      <p className="px-4 pb-4 text-[17px] leading-relaxed">{post.text}</p>
      {fig && <button type="button" onClick={() => onOpen(fig.id)} className="shelf shelf-cell w-full" aria-label={`Open ${fig.name}`}>
        <span className="shelf-stand h-64 pt-6"><Figure fig={fig} className={fig.photo ? "h-[88%]" : "h-full"} /></span>
        <span className="shelf-board block"><span className="shelf-tag">{fig.name}</span></span>
      </button>}
      <div className="p-4">
        <LikeButton liked={post.liked} count={post.likes} onClick={() => likePost(post.id)} label="Like this post" />
        {post.comments.length > 0 && <ul className="mt-4 space-y-2">{post.comments.map((c, i) => <li key={i}><span className="font-semibold">{users.find((u) => u.id === c.userId)?.name}</span> {c.text}</li>)}</ul>}
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { comment(post.id, text.trim()); setText(""); } }}>
          <Input id={`comment-${post.id}`} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} aria-label={`Comment on ${user.name}'s post`} placeholder="Write a comment" className="h-11 text-base" />
          <Button type="submit" variant="secondary" disabled={!text.trim()}>Send</Button>
        </form>
      </div>
    </article>
  );
}
