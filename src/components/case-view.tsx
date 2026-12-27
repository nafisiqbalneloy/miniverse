"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CLOSE_UP_LIMIT, money, plural, type Fig, type GlassCase } from "@/lib/model";
import { editFig, removeFig } from "@/lib/server/actions";
import { CaseForm } from "./case-form";
import { CaseFrame, FigPicture, Heart } from "./glass-case";
import { Like } from "./like";
import { ReportButton } from "./person";
import { Modal, readPrice, Sure, useSave } from "./ui";
import { UploadDialog, type CaseChoice } from "./upload";

const ORDER = {
  new: ["Newest first", () => 0],
  price: ["Highest price", (a: Fig, b: Fig) => (b.price ?? -1) - (a.price ?? -1)],
  likes: ["Most liked", (a: Fig, b: Fig) => b.likes - a.likes],
  name: ["Name", (a: Fig, b: Fig) => a.name.localeCompare(b.name, undefined, { numeric: true })],
} as const;

/** One open case. The owner can add and change things, everyone else can look and like. */
export function CaseView({
  c,
  owner,
  myCases,
  loggedIn,
}: {
  c: GlassCase;
  owner: { name: string; username: string; currency: string; isMe: boolean };
  /** the owner's cases, to move a figure to */
  myCases: CaseChoice[];
  loggedIn: boolean;
}) {
  const mine = owner.isMe;
  const prices = mine || c.showPrices;
  const [near, setNear] = useState(c.count <= CLOSE_UP_LIMIT);
  const [find, setFind] = useState("");
  const [order, setOrder] = useState<keyof typeof ORDER>("new");
  const [adding, setAdding] = useState<File[] | null>(null);
  const [changing, setChanging] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const busyDialog = useRef(false);
  useEffect(() => {
    busyDialog.current = !!adding || changing || !!openId;
  });

  // photos can be dropped anywhere on the page
  useEffect(() => {
    if (!mine) return;
    const over = (e: DragEvent) => e.preventDefault();
    const drop = (e: DragEvent) => {
      e.preventDefault();
      const files = [...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith("image/"));
      if (files.length && !busyDialog.current) setAdding(files.slice(0, 50));
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [mine]);
  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => setFresh(null), 1700);
    return () => clearTimeout(t);
  }, [fresh]);

  const tools = c.count > 12;
  const list = useMemo(() => {
    if (!tools) return c.figs;
    const q = find.trim().toLowerCase();
    return c.figs.filter((f) => f.name.toLowerCase().includes(q)).sort(ORDER[order][1]);
  }, [c.figs, tools, find, order]);
  const shown = c.figs.find((f) => f.id === openId);
  const label = (f: Fig) =>
    `${f.name}${f.wanted ? ", still missing" : ""}${prices && f.price !== null ? `, ${money(owner.currency, f.price)}` : ""}`;
  const point = (f: Fig) => (e: React.SyntheticEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({
      text: label(f),
      x: Math.max(100, Math.min(window.innerWidth - 100, r.left + r.width / 2)),
      y: r.top,
    });
  };

  return (
    <>
      <div className="head mb-9">
        <div className="min-w-0">
          <h1 className="wrap-anywhere">{mine ? c.name : `${owner.name}'s ${c.name}`}</h1>
          {!mine && (
            <p className="muted mt-2">
              Case by{" "}
              <Link className="link" href={`/u/${owner.username}`}>
                @{owner.username}
              </Link>
            </p>
          )}
        </div>
        {mine && (
          <div className="row">
            <button type="button" className="b" onClick={() => setChanging(true)}>
              Change case
            </button>
            <button type="button" className="b [--c:var(--grn)]" onClick={() => setAdding([])}>
              Upload photos
            </button>
          </div>
        )}
      </div>
      {tools && (
        <div className="tools">
          <input
            type="search"
            aria-label="Find a figure"
            placeholder="Find a figure"
            value={find}
            onChange={(e) => setFind(e.target.value)}
          />
          <select
            aria-label="Order"
            value={order}
            onChange={(e) => setOrder(e.target.value as keyof typeof ORDER)}
          >
            {Object.entries(ORDER)
              .filter(([k]) => prices || k !== "price")
              .map(([k, [name]]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
          </select>
          <button type="button" className="b" aria-pressed={!near} onClick={() => setNear(false)}>
            Whole case
          </button>
          <button type="button" className="b" aria-pressed={near} onClick={() => setNear(true)}>
            Close up
          </button>
        </div>
      )}
      {find && !list.length ? (
        <p className="py-10">No figure called “{find}” in this case.</p>
      ) : (
        <CaseFrame
          color={c.color}
          label={c.name}
          right={`${find ? `${list.length} of ` : ""}${plural(c.count, "figure")}${c.total !== null ? `, ${money(owner.currency, c.total)}` : ""}`}
          view={near ? (prices ? "near" : "near plain") : "whole"}
          rows={near && tools ? 1 : 2}
          open={!!fresh}
        >
          {list.map((f) => (
            <div key={f.id} className={`slot ${f.id === fresh ? "drop" : ""}`}>
              {near &&
                (mine ? (
                  f.likes > 0 && (
                    <span className="heart" aria-label={plural(f.likes, "like")}>
                      <Heart />
                      {f.likes}
                    </span>
                  )
                ) : (
                  <Like fig={f} loggedIn={loggedIn} className="heart" />
                ))}
              <button
                type="button"
                className="pic"
                aria-label={label(f)}
                onClick={() => {
                  setTip(null);
                  setOpenId(f.id);
                }}
                {...(!near && {
                  onMouseEnter: point(f),
                  onFocus: point(f),
                  onMouseLeave: () => setTip(null),
                  onBlur: () => setTip(null),
                })}
              >
                <FigPicture fig={f} small={!near} />
                <span className="stand" />
                {near && prices && (
                  <span className={`tag ${f.wanted || f.price === null ? "none" : ""}`}>
                    {f.wanted
                      ? "Missing"
                      : f.price === null
                        ? mine
                          ? "Add price"
                          : "No price"
                        : money(owner.currency, f.price)}
                  </span>
                )}
              </button>
            </div>
          ))}
          {mine && !find && (
            <div className="slot">
              <button
                type="button"
                className="pic"
                aria-label="Add a photo here"
                onClick={() => setAdding([])}
              >
                <span className="plus">+</span>
                <span className="stand" />
                {near && <span className="h-8" />}
              </button>
            </div>
          )}
        </CaseFrame>
      )}
      <p className="muted mt-6">
        {mine
          ? c.count
            ? "Drop photos anywhere on this page to add more. Tap a figure to change its name or price."
            : "Plenty of room in here. Press the + and move your first figure in."
          : c.count
            ? "Tap a figure for a closer look."
            : "Nobody has moved in yet. Come back soon."}
      </p>
      {tip && !near && (
        <div id="tip" style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </div>
      )}
      {adding && (
        <UploadDialog
          cases={myCases}
          caseId={c.id}
          currency={owner.currency}
          files={adding}
          onSaved={(id, to) => to === c.id && setFresh(id)}
          onClose={() => setAdding(null)}
        />
      )}
      {changing && <CaseForm c={c} onClose={() => setChanging(false)} />}
      {shown &&
        (mine ? (
          <EditFig fig={shown} cases={myCases} currency={owner.currency} onClose={() => setOpenId(null)} />
        ) : (
          <Modal title={shown.name} onClose={() => setOpenId(null)}>
            <BigPicture fig={shown} />
            <div className="row">
              <Like fig={shown} loggedIn={loggedIn} />
              {shown.wanted ? (
                <span className="tag none">Still missing</span>
              ) : (
                shown.price !== null && <span className="tag">{money(owner.currency, shown.price)}</span>
              )}
            </div>
            <div className="row mt-7">
              <button type="button" className="b" onClick={() => setOpenId(null)}>
                Close
              </button>
              {loggedIn && <ReportButton username={owner.username} figId={shown.id} />}
            </div>
          </Modal>
        ))}
    </>
  );
}

function BigPicture({ fig }: { fig: Fig }) {
  return (
    <div className="pair !grid-cols-1">
      <figure>
        <div className="!h-72 [&_img]:!max-h-[17rem]">
          <FigPicture fig={fig} alt={fig.name} />
        </div>
      </figure>
    </div>
  );
}
function EditFig({
  fig,
  cases,
  currency,
  onClose,
}: {
  fig: Fig;
  cases: CaseChoice[];
  currency: string;
  onClose: () => void;
}) {
  const { busy, save } = useSave();
  return (
    <Modal title={fig.name} onClose={onClose}>
      <BigPicture fig={fig} />
      <p>{plural(fig.likes, "like")}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save(
            () =>
              editFig({
                id: fig.id,
                name: String(f.get("name")),
                price: readPrice(f.get("price")),
                caseId: String(f.get("case")),
                wanted: f.has("wanted"),
              }),
            onClose,
          );
        }}
      >
        <label>
          Name
          <input name="name" required maxLength={80} defaultValue={fig.name} />
        </label>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <label>
            Price in {currency}
            <input
              name="price"
              type="number"
              min="0"
              max="99999999"
              step="any"
              inputMode="decimal"
              defaultValue={fig.price ?? ""}
            />
          </label>
          <label>
            Case
            <select name="case" defaultValue={fig.caseId}>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="check">
          <input type="checkbox" name="wanted" defaultChecked={fig.wanted} /> I don&apos;t have this one yet
        </label>
        <div className="row mt-7">
          <button className="b [--c:var(--grn)]" disabled={busy}>
            Save
          </button>
          <button type="button" className="b" onClick={onClose}>
            Close
          </button>
          <Sure ask="Delete for good?" busy={busy} onYes={() => save(() => removeFig(fig.id), onClose)}>
            Take out
          </Sure>
        </div>
      </form>
    </Modal>
  );
}
