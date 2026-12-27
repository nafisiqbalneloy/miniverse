"use client";
/* eslint-disable @next/next/no-img-element -- previews made in the browser */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CAREFUL, cutOut, forSaving, openPhoto } from "@/lib/photo";
import { addFig } from "@/lib/server/actions";
import { Modal, readPrice, useSave } from "./ui";

export interface CaseChoice {
  id: string;
  name: string;
}
interface Props {
  cases: CaseChoice[];
  /** the case picked at the start */
  caseId?: string;
  currency: string;
  /** photos that were dropped on the page */
  files?: File[];
  onSaved?: (id: string, caseId: string) => void;
  onClose: () => void;
}

/** Choose photos, check the cut-out, name each figure and put it in a case. */
export function UploadDialog({ cases, caseId, currency, files, onSaved, onClose }: Props) {
  const [queue, setQueue] = useState(files ?? []);
  const [at, setAt] = useState(0);
  const [into, setInto] = useState(caseId ?? cases[0]?.id);
  const pick = useRef<HTMLInputElement>(null);
  const file = queue[at];
  return (
    <Modal
      title={
        file ? (queue.length > 1 ? `Photo ${at + 1} of ${queue.length}` : "Your new figure") : "Upload photos"
      }
      onClose={onClose}
    >
      {file ? (
        <Review
          key={at}
          file={file}
          cases={cases}
          into={into}
          currency={currency}
          last={at === queue.length - 1}
          onSkip={() => (at < queue.length - 1 ? setAt(at + 1) : onClose())}
          onSaved={(id, to) => {
            setInto(to);
            onSaved?.(id, to);
            if (at < queue.length - 1) setAt(at + 1);
            else onClose();
          }}
        />
      ) : (
        <>
          <p className="mt-3 mb-7">
            Stand your figure in front of something plain and fit all of it in the photo. Got a whole crew?
            Pick up to 50 photos at once.
          </p>
          <input
            ref={pick}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => setQueue([...(e.target.files ?? [])].slice(0, 50))}
          />
          <div className="row">
            <button type="button" className="b [--c:var(--grn)]" onClick={() => pick.current?.click()}>
              Choose photos
            </button>
            <button type="button" className="b" onClick={onClose}>
              Cancel
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

function Review({
  file,
  cases,
  into,
  currency,
  last,
  onSkip,
  onSaved,
}: {
  file: File;
  cases: CaseChoice[];
  into?: string;
  currency: string;
  last: boolean;
  onSkip: () => void;
  onSaved: (id: string, caseId: string) => void;
}) {
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [cut, setCut] = useState<HTMLCanvasElement | null>(null);
  const [views, setViews] = useState({ before: "", after: "" });
  const [state, setState] = useState<"opening" | "ready" | "bad">("opening");
  const [whole, setWhole] = useState(false);
  const { busy, save } = useSave();

  useEffect(() => {
    let here = true;
    openPhoto(file).then(
      (c) => {
        if (!here) return;
        const k = cutOut(c, CAREFUL);
        setPhoto(c);
        setCut(k);
        setWhole(!k);
        setViews({ before: c.toDataURL("image/jpeg", 0.8), after: k?.toDataURL() ?? "" });
        setState("ready");
      },
      () => here && setState("bad"),
    );
    return () => {
      here = false;
    };
  }, [file]);

  if (state === "opening") return <p className="mt-4">Opening the photo</p>;
  if (state === "bad" || !photo)
    return (
      <>
        <p className="mt-3 mb-7">
          {file.name} could not be opened. Use a JPG or PNG. iPhone HEIC photos open in Safari.
        </p>
        <button type="button" className="b" onClick={onSkip}>
          {last ? "Close" : "Next photo"}
        </button>
      </>
    );
  const recut = (strength: number) => {
    const k = cutOut(photo, strength);
    setCut(k);
    setViews((v) => ({ ...v, after: k?.toDataURL() ?? "" }));
  };
  const useCut = !whole && !!cut;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const to = String(f.get("case"));
        const image = forSaving(useCut ? cut : photo, useCut);
        save(
          () =>
            addFig({ caseId: to, name: String(f.get("name")), price: readPrice(f.get("price")), ...image }),
          (r) => onSaved(r.id!, to),
        );
      }}
    >
      <div className="pair">
        <figure>
          <div>
            <img src={views.before} alt="Your photo" />
          </div>
          Your photo
        </figure>
        <figure>
          <div>
            {whole || !views.after ? (
              <img src={views.before} alt="The whole photo" className="border-4 border-white" />
            ) : (
              <img src={views.after} alt="The figure without its background" />
            )}
          </div>
          In the case
        </figure>
      </div>
      {!whole && (
        <label className="!mt-0">
          {cut ? "Remove less or more" : "Nothing was cut out. Move this, or keep the whole photo"}
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            defaultValue={CAREFUL}
            onChange={(e) => recut(Number(e.target.value))}
          />
        </label>
      )}
      <label className="check !mt-2">
        <input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} /> Keep the whole
        photo
      </label>
      <label>
        Name
        <input name="name" required maxLength={80} placeholder="Who is this?" autoComplete="off" />
      </label>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <label>
          Price in {currency}, if you want
          <input name="price" type="number" min="0" max="99999999" step="any" inputMode="decimal" />
        </label>
        <label>
          Case
          <select name="case" defaultValue={into}>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="row mt-7">
        <button className="b [--c:var(--grn)]" disabled={busy}>
          {busy ? "Saving" : "Put it in the case"}
        </button>
        <button type="button" className="b" onClick={onSkip} disabled={busy}>
          {last ? "Cancel" : "Skip this one"}
        </button>
      </div>
    </form>
  );
}

/** The green button on the dashboard. Opens the case when the last photo is in. */
export function UploadButton(p: Omit<Props, "onClose" | "onSaved" | "files">) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const went = useRef("");
  return (
    <>
      <button type="button" className="b [--c:var(--grn)]" onClick={() => setOpen(true)}>
        Upload photos
      </button>
      {open && (
        <UploadDialog
          {...p}
          onSaved={(_, to) => (went.current = to)}
          onClose={() => {
            setOpen(false);
            if (went.current) router.push(`/case/${went.current}`);
          }}
        />
      )}
    </>
  );
}
