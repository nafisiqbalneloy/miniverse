"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Result } from "@/lib/model";

/** Runs a server action and shows a message when it fails. */
/** Thrown inside a save to show its own message. */
export class NotSaved extends Error {}
export function useSave() {
  const [busy, start] = useTransition();
  const save = (call: () => Promise<Result>, done?: (r: { id?: string }) => void) =>
    start(async () => {
      let r: Result;
      try {
        r = await call();
      } catch (e) {
        if (e instanceof NotSaved) r = { ok: false, error: e.message };
        else r = { ok: false, error: "That was not saved. Check your connection and try again." };
      }
      if (r.ok) done?.(r);
      else toast.error(r.error);
    });
  return { busy, save };
}
/** A pop-up. It is only in the page while it is open. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="m-auto"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <h2 className="wrap-anywhere">{title}</h2>
      {children}
    </dialog>
  );
}
/** A button that asks once more before it does something that can't be undone. */
export function Sure({
  children,
  ask,
  onYes,
  busy,
}: {
  children: React.ReactNode;
  ask: string;
  onYes: () => void;
  busy?: boolean;
}) {
  const [sure, setSure] = useState(false);
  return (
    <button
      type="button"
      className="b [--c:var(--red)]"
      disabled={busy}
      onClick={() => (sure ? onYes() : setSure(true))}
      onBlur={() => setSure(false)}
    >
      {sure ? ask : children}
    </button>
  );
}
export const readPrice = (v: FormDataEntryValue | null) => (v ? Number(v) : null);
