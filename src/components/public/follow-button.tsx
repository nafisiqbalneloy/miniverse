"use client";

import { Check, Loader2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { followUser, unfollowUser } from "@/lib/social-actions";
import { cn } from "@/lib/utils";

export function FollowButton({
  username,
  isFollowing,
  signedIn,
}: {
  username: string;
  isFollowing: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [following, setFollowing] = useOptimistic(isFollowing);

  if (!signedIn) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/u/${username}`)}`}
        className={cn(buttonVariants({ size: "lg" }), "h-9")}
      >
        <UserPlus className="size-4" /> Log in to follow
      </Link>
    );
  }

  function toggle() {
    startTransition(async () => {
      setFollowing(!following);
      const r = following ? await unfollowUser(username) : await followUser(username);
      if (!r.ok) toast.error(r.error);
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      size="lg"
      variant={following ? "outline" : "default"}
      className="h-9"
      aria-pressed={following}
      onClick={toggle}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : following ? (
        <Check className="size-4" />
      ) : (
        <UserPlus className="size-4" />
      )}
      {following ? "Following" : "Follow"}
    </Button>
  );
}
