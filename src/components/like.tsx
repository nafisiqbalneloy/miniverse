"use client";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Fig } from "@/lib/model";
import { setLike } from "@/lib/server/actions";
import { Heart } from "./glass-case";

/** Shows at once and goes back if saving fails. Visitors are sent to log in. */
export function Like({
  fig,
  loggedIn,
  className = "like",
}: {
  fig: Fig;
  loggedIn: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [, start] = useTransition();
  const [pop, setPop] = useState(false);
  const [on, flip] = useOptimistic(fig.liked);
  const likes = fig.likes + Number(on) - Number(fig.liked);
  return (
    <button
      type="button"
      className={`${className} ${pop && on ? "pop" : ""}`}
      aria-pressed={on}
      aria-label={`Like ${fig.name}, ${likes} so far`}
      onClick={() =>
        loggedIn
          ? start(async () => {
              flip(!on);
              setPop(!on);
              const r = await setLike(fig.id, !on).catch(() => null);
              if (!r?.ok) toast.error(r?.error ?? "That was not saved. Try again.");
            })
          : router.push("/login")
      }
    >
      <Heart />
      {likes}
    </button>
  );
}
