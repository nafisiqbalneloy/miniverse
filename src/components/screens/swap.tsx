"use client";
import { ArrowLeftRight, Check, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { H1 } from "@/components/app/shell";
import { Figure } from "@/components/figure/shelf";
import { Button, buttonVariants } from "@/components/ui/button";
import { ME, type Fig, type Swap } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Two figures facing each other on the swap table. */
export function Table({
  left,
  right,
  leftLabel,
  rightLabel,
}: {
  left?: Fig;
  right?: Fig;
  leftLabel: string;
  rightLabel: string;
}) {
  const side = (f: Fig | undefined, label: string) => (
    <div className="shelf-cell">
      <span className="shelf-stand h-52 pt-5 sm:h-72">
        {f ? (
          <span key={f.id} className="land block h-full">
            <Figure fig={f} alt={f.name} className={f.photo ? "h-[86%]" : "h-full"} />
          </span>
        ) : (
          <Figure fig={{ status: "wishlist" }} className="h-full" />
        )}
      </span>
      <span className="shelf-board block">
        <span className="shelf-tag">{f?.name ?? "Pick one"}</span>
      </span>
      <span className="shelf-note block">{label}</span>
    </div>
  );
  return (
    <div className="shelf relative grid grid-cols-2 rounded-lg">
      {side(left, leftLabel)}
      {side(right, rightLabel)}
      <span className="absolute top-[38%] left-1/2 z-[3] grid size-14 -translate-x-1/2 place-items-center rounded-lg bg-sun text-ink">
        <ArrowLeftRight className="size-7" aria-hidden />
      </span>
    </div>
  );
}

/** An offer someone made to you, with the two answers. */
export function Offer({ swap }: { swap: Swap }) {
  const { figs, users, answerSwap } = useStore();
  const who = users.find((u) => u.id === swap.from);
  const give = figs.find((f) => f.id === swap.give),
    get = figs.find((f) => f.id === swap.get);
  if (!give || !get || !who) return null;
  return (
    <div>
      <Table left={give} right={get} leftLabel={`${who.name} gives`} rightLabel="You give" />
      <div className="flex gap-2">
        <Button
          onClick={async () => {
            if (await answerSwap(swap.id, true))
              toast.success(
                `Agreed. ${give.name} is on your shelf. Now arrange the real swap with ${who.name}.`,
              );
          }}
        >
          <Check /> Agree to swap
        </Button>
        <Button variant="ghost" onClick={() => void answerSwap(swap.id, false)}>
          <X /> No thanks
        </Button>
      </div>
    </div>
  );
}

export function SwapScreen({ id }: { id: string }) {
  const { figs, users, myFigs, swaps, offerSwap, cancelSwap } = useStore();
  const router = useRouter();
  const want = figs.find((f) => f.id === id && f.ownerId !== ME && f.status !== "wishlist");
  const have = myFigs
    .filter((f) => f.status !== "wishlist")
    .sort((a, b) => Number(b.status === "trade") - Number(a.status === "trade"));
  const [give, setGive] = useState<string | null>(null);
  const who = users.find((u) => u.id === want?.ownerId);
  if (!want || !who)
    return (
      <div>
        <h1 className={H1}>This figure is not up for a swap</h1>
        <Link href="/street" className={cn(buttonVariants(), "mt-6")}>
          Back to the street
        </Link>
      </div>
    );
  const mine = have.find((f) => f.id === give);
  const sent = swaps.find((w) => w.from === ME && w.get === want.id && w.state === "open");
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className={H1}>Swap with {who.name}</h1>
      <p className="mt-2 mb-6 text-lg text-muted-foreground">
        {sent
          ? `${who.name} has your offer. Nothing moves until you both agree.`
          : "Put one of yours on the table."}
      </p>
      <Table
        left={mine ?? (sent ? figs.find((f) => f.id === sent.give) : undefined)}
        right={want}
        leftLabel="You give"
        rightLabel={`${who.name} gives`}
      />
      {sent && (
        <Button variant="secondary" onClick={() => void cancelSwap(sent.id)}>
          Take the offer back
        </Button>
      )}
      {!sent && !have.length && (
        <Link href="/collection/new" className={buttonVariants()}>
          Add a figure to swap
        </Link>
      )}
      {!sent && have.length > 0 && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-3" role="group" aria-label="Your figures">
            {have.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={give === f.id}
                aria-label={f.name}
                onClick={() => setGive(f.id)}
                className={cn(
                  "flex h-24 w-18 shrink-0 items-end justify-center overflow-hidden rounded-md border-2 border-transparent bg-wall",
                  give === f.id && "border-primary",
                )}
              >
                <Figure fig={f} className="h-[92%]" />
              </button>
            ))}
          </div>
          <Button
            size="lg"
            className="mt-3"
            disabled={!mine}
            onClick={async () => {
              if (await offerSwap(mine!.id, want.id, want.ownerId)) {
                toast.success(`Offer sent to ${who.name}.`);
                router.push(`/u/${who.username}`);
              }
            }}
          >
            Send offer
          </Button>
        </>
      )}
    </div>
  );
}
