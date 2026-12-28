"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { warmUp } from "@/lib/cutout";
import { openPhoto } from "@/lib/photo";
import { addFig } from "@/lib/server/actions";
import { CasePicker, useCaseChoice } from "./case-picker";
import { Icon } from "./icon";
import { PhotoTools, type Ready } from "./photo-tools";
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

/** Choose photos, see the background disappear, name each figure and put it in a case. */
export function UploadDialog({ cases, caseId, currency, files, onSaved, onClose }: Props) {
  const [queue, setQueue] = useState(files ?? []);
  const [at, setAt] = useState(0);
  const [into, setInto] = useState(caseId);
  const [built, setBuilt] = useState<CaseChoice[]>([]); // cases made while this window is open
  const all = [...cases, ...built.filter((b) => !cases.some((c) => c.id === b.id))];
  const pick = useRef<HTMLInputElement>(null);
  const file = queue[at];
  useEffect(() => void warmUp(), []);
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
          cases={all}
          into={into}
          currency={currency}
          last={at === queue.length - 1}
          onSkip={() => (at < queue.length - 1 ? setAt(at + 1) : onClose())}
          onSaved={(id, to) => {
            setInto(to.id);
            if (!all.some((c) => c.id === to.id)) setBuilt([...built, to]);
            onSaved?.(id, to.id);
            if (at < queue.length - 1) setAt(at + 1);
            else onClose();
          }}
        />
      ) : (
        <>
          <p className="mt-3 mb-7">
            Any photo is fine. The background goes away by itself. Got a whole crew? Pick up to 50 photos at
            once.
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
              <Icon name="camera" />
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
  onSaved: (id: string, to: CaseChoice) => void;
}) {
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [bad, setBad] = useState(false);
  const picture = useRef<Ready>(null);
  const onReady = useCallback((r: Ready) => {
    picture.current = r;
  }, []);
  const { busy, save } = useSave();
  const choose = useCaseChoice(cases);

  useEffect(() => {
    let here = true;
    openPhoto(file).then(
      (c) => here && setPhoto(c),
      () => here && setBad(true),
    );
    return () => {
      here = false;
    };
  }, [file]);

  if (bad)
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
  if (!photo) return <p className="mt-4">Opening the photo</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        let to: CaseChoice;
        save(
          async () => {
            const image = await picture.current!();
            to = await choose(f);
            return addFig({
              caseId: to.id,
              name: String(f.get("name")),
              price: readPrice(f.get("price")),
              ...image,
            });
          },
          (r) => onSaved(r.id!, to),
        );
      }}
    >
      <PhotoTools photo={photo} onReady={onReady} />
      <label>
        Name
        <input name="name" required maxLength={80} placeholder="Who is this?" autoComplete="off" />
      </label>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <label>
          Price in {currency}, if you want
          <input name="price" type="number" min="0" max="99999999" step="any" inputMode="decimal" />
        </label>
        <CasePicker cases={cases} value={into} />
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
