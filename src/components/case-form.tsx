"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  COLOR_NAME,
  COLORS,
  guessScene,
  plural,
  SCENE_NAME,
  SCENES,
  SERIES,
  type GlassCase,
  type Scene,
} from "@/lib/model";
import { editCase, makeCase, removeCase } from "@/lib/server/actions";
import { Icon } from "./icon";
import { Modal, Sure, useSave } from "./ui";

/** Makes a new case, or changes one when `c` is given. */
export function CaseForm({ c, onClose }: { c?: GlassCase; onClose: () => void }) {
  const router = useRouter();
  const { busy, save } = useSave();
  const [scene, setScene] = useState<Scene | null>(c?.scene ?? null);
  const [name, setName] = useState(c?.name ?? "");
  // until one is picked, the backdrop follows the name
  const picked = scene ?? guessScene(name);
  return (
    <Modal title={c ? "Change this case" : "Build a new case"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const v = {
            name: String(f.get("name")),
            color: String(f.get("color")),
            scene: picked,
            showPrices: f.has("prices"),
          };
          if (c) save(() => editCase({ ...v, id: c.id }), onClose);
          else
            save(
              () => makeCase(v),
              (r) => router.push(`/case/${r.id}`),
            );
        }}
      >
        <label>
          Name
          <input
            name="name"
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pick a series or type your own"
            list="series"
            autoComplete="off"
          />
          <datalist id="series">
            {SERIES.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>
        <label>
          Colour
          <select name="color" defaultValue={c?.color ?? "lilac"}>
            {COLORS.map((k) => (
              <option key={k} value={k}>
                {COLOR_NAME[k]}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="scenes">
          <legend>Backdrop</legend>
          {SCENES.map((k) => (
            <label key={k} className={`s-${k}`}>
              <input type="radio" name="scene" checked={picked === k} onChange={() => setScene(k)} />
              <span>{SCENE_NAME[k]}</span>
            </label>
          ))}
        </fieldset>
        <label className="check">
          <input type="checkbox" name="prices" defaultChecked={c?.showPrices ?? true} /> Everyone can see the
          prices in this case
        </label>
        <div className="row mt-7">
          <button className="b [--c:var(--grn)]" disabled={busy}>
            {c ? "Save" : "Build this case"}
          </button>
          <button type="button" className="b" onClick={onClose}>
            Cancel
          </button>
          {c && (
            <Sure
              busy={busy}
              ask={c.count ? `Delete it and ${plural(c.count, "figure")}?` : "Delete for good?"}
              onYes={() =>
                save(
                  () => removeCase(c.id),
                  () => router.push("/dashboard"),
                )
              }
            >
              Delete case
            </Sure>
          )}
        </div>
      </form>
    </Modal>
  );
}
export function NewCaseButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="newcase w-full" onClick={() => setOpen(true)}>
        <span className="b [--c:var(--grn)]">
          <Icon name="plus" />
          Build a new case
        </span>
      </button>
      {open && <CaseForm onClose={() => setOpen(false)} />}
    </>
  );
}
