"use client";
import { Lightbulb } from "lucide-react";
import Link from "next/link";
import { FriendButton } from "@/components/app/pieces";
import { Figure } from "@/components/figure/shelf";
import { Button, buttonVariants } from "@/components/ui/button";
import { ME, type Fig, type User } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** The lit window itself. The more lamps people light, the brighter it gets. */
export function Glass({
  figs,
  lamps,
  className,
  children,
}: {
  figs: Fig[];
  lamps: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const rows = figs.length > 3 ? [figs.slice(0, 3), figs.slice(3, 6)] : [figs];
  return (
    <div
      className={cn("glass flex flex-col justify-end", className)}
      style={{ filter: `brightness(${Math.min(1.14, 0.84 + lamps / 200)})` }}
    >
      {rows.map((r, i) => (
        <div
          key={i}
          className="flex h-1/2 items-end justify-evenly border-b-[9px] border-[#101a52] px-1 only:h-3/4"
        >
          {r.map((f) => (
            <Figure
              key={f.id}
              fig={f}
              alt={f.name}
              className={cn("h-full min-w-0 object-contain", f.photo && "h-[86%]")}
            />
          ))}
        </div>
      ))}
      {children}
    </div>
  );
}

export function LampButton({ user }: { user: User }) {
  const { lit, lightLamp } = useStore();
  const on = lit.includes(user.id);
  return (
    <Button variant={on ? "secondary" : "outline"} aria-pressed={on} onClick={() => lightLamp(user.id)}>
      <Lightbulb className={cn(on && "fill-sun text-sun")} /> {on ? "Lamp is lit" : "Light a lamp"}
    </Button>
  );
}

/** One collector's house front on the street. */
export function House({ user }: { user: User }) {
  const { figs, notes, lit } = useStore();
  const own = figs.filter((f) => f.ownerId === user.id && f.status !== "wishlist");
  const on = lit.includes(user.id);
  const lamps = user.lamps + (on ? 1 : 0);
  const note = notes.find((n) => n.on === user.id);
  const mine = user.id === ME;
  return (
    <article
      className="house w-[19.5rem] shrink-0 snap-center px-5 pt-5 pb-5 sm:w-[22rem]"
      style={{ "--w": user.wall } as React.CSSProperties}
      aria-label={`${user.name}'s window`}
    >
      <h3 className="sign text-center text-4xl">{user.name}</h3>
      <Link
        href={`/u/${user.username}`}
        className="relative mt-4 block"
        aria-label={`Step inside ${user.name}'s window`}
      >
        <Glass figs={own.slice(0, 6)} lamps={lamps + (on ? 25 : 0)} className="h-72" />
        {note && (
          <p className="note absolute -right-3 -bottom-7 z-[4] line-clamp-3 w-44 rotate-2">
            <b>{note.fromName}:</b> {note.text}
          </p>
        )}
      </Link>
      <div className="mt-4 flex h-16 items-end gap-3">
        <span className="lamp shrink-0" data-on={on || mine} />
        <p className="text-sm leading-tight text-white/85">
          <b className="block text-lg">{lamps}</b> lamps lit here
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 [&>*]:w-full [&>*]:px-2">
        {mine ? (
          <Link href={`/u/${user.username}`} className={cn(buttonVariants(), "col-span-2")}>
            Go to your window
          </Link>
        ) : (
          <>
            <LampButton user={user} />
            <FriendButton userId={user.id} />
          </>
        )}
      </div>
    </article>
  );
}
