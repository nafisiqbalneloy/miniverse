"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { COLOR_NAME, COLORS, plural, type GlassCase } from "@/lib/model";
import { editCase, makeCase, removeCase } from "@/lib/server/actions";
import { Modal, Sure, useSave } from "./ui";

/** Makes a new case, or changes one when `c` is given. */
export function CaseForm({ c, onClose }: { c?: GlassCase; onClose: () => void }) {
  const router = useRouter();
  const { busy, save } = useSave();
  return (
    <Modal title={c ? "Change this case" : "Build a new case"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const v = { name: String(f.get("name")), color: String(f.get("color")) };
          if (c) save(() => editCase({ ...v, id: c.id, showPrices: f.has("prices") }), onClose);
          else
            save(
              () => makeCase(v),
              (r) => router.push(`/case/${r.id}`),
            );
        }}
      >
        <label>
          Name
          <input name="name" required maxLength={40} defaultValue={c?.name} placeholder="Harry Potter" />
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
        {c && (
          <label className="check">
            <input type="checkbox" name="prices" defaultChecked={c.showPrices} /> Let visitors see the prices
            in this case
          </label>
        )}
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
        Build a new case
      </button>
      {open && <CaseForm onClose={() => setOpen(false)} />}
    </>
  );
}
