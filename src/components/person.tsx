"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { Friendship } from "@/lib/model";
import { sendReport, setBlock, setFriend } from "@/lib/server/actions";
import { Icon } from "./icon";
import { Modal, Sure, useSave } from "./ui";

export function FriendButton({
  username,
  friendship,
  loggedIn,
}: {
  username: string;
  friendship: Friendship;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const { busy, save } = useSave();
  const go = (want: "sent" | "friends" | "none") => () =>
    loggedIn ? save(() => setFriend(username, want)) : router.push("/login");
  if (friendship === "incoming")
    return (
      <div className="row">
        <button type="button" className="b [--c:var(--grn)]" disabled={busy} onClick={go("friends")}>
          Accept
        </button>
        <button type="button" className="b" disabled={busy} onClick={go("none")}>
          No thanks
        </button>
      </div>
    );
  if (friendship === "friends")
    return (
      <Sure ask="Stop being friends?" busy={busy} onYes={go("none")}>
        Remove friend
      </Sure>
    );
  return friendship === "sent" ? (
    <button type="button" className="b" disabled={busy} onClick={go("none")}>
      Take back request
    </button>
  ) : (
    <button type="button" className="b [--c:var(--yel)]" disabled={busy} onClick={go("sent")}>
      <Icon name="plus" />
      Add friend
    </button>
  );
}
export function BlockButton({ username, blocked }: { username: string; blocked?: boolean }) {
  const router = useRouter();
  const { busy, save } = useSave();
  if (blocked)
    return (
      <button
        type="button"
        className="b"
        disabled={busy}
        onClick={() => save(() => setBlock(username, false))}
      >
        Unblock
      </button>
    );
  return (
    <Sure
      ask="Yes, block"
      busy={busy}
      onYes={() =>
        save(
          () => setBlock(username, true),
          () => {
            toast.success("Blocked. You can undo this in Settings.");
            router.push("/explore");
          },
        )
      }
    >
      Block
    </Sure>
  );
}
export function ReportButton({ username, figId = null }: { username: string; figId?: string | null }) {
  const [open, setOpen] = useState(false);
  const { busy, save } = useSave();
  return (
    <>
      <button type="button" className="b" onClick={() => setOpen(true)}>
        Report
      </button>
      {open && (
        <Modal title={figId ? "Report this figure" : `Report @${username}`} onClose={() => setOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const reason = String(new FormData(e.currentTarget).get("reason"));
              save(
                () => sendReport({ username, figId, reason }),
                () => {
                  toast.success("Report sent.");
                  setOpen(false);
                },
              );
            }}
          >
            <label>
              What is wrong?
              <textarea name="reason" required maxLength={300} />
            </label>
            <div className="row mt-7">
              <button className="b [--c:var(--red)]" disabled={busy}>
                Send report
              </button>
              <button type="button" className="b" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
