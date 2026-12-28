"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { CLOSE_UP_LIMIT, money, plural, type Fig, type GlassCase } from "@/lib/model";
import { openPhoto } from "@/lib/photo";
import { arrangeCase, editFig, removeFig } from "@/lib/server/actions";
import { CaseForm } from "./case-form";
import { CasePicker, useCaseChoice } from "./case-picker";
import { CaseFrame, FigName, FigPicture, Ghosts, Heart } from "./glass-case";
import { Like } from "./like";
import { ReportButton } from "./person";
import { PhotoTools, type Ready } from "./photo-tools";
import { Modal, readPrice, Sure, useSave } from "./ui";
import { UploadDialog, type CaseChoice } from "./upload";

const ORDER = {
  own: ["Case order", () => 0],
  new: ["Newest first", (a: Fig, b: Fig) => b.at - a.at],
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
  const [order, setOrder] = useState<keyof typeof ORDER>("own");
  const [adding, setAdding] = useState<File[] | null>(null);
  const [changing, setChanging] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  /** the new order while the owner is moving figures */
  const [moved, setMoved] = useState<string[] | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const { busy, save } = useSave();
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const router = useRouter();
  const went = useRef(c.id); // the case the last upload went into
  const busyDialog = useRef(false);
  useEffect(() => {
    busyDialog.current = !!adding || changing || !!openId || !!moved;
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
    const t = setTimeout(() => setFresh(null), 3400);
    return () => clearTimeout(t);
  }, [fresh]);

  const tools = c.count > 12;
  const list = useMemo(() => {
    if (moved) return moved.flatMap((id) => c.figs.find((f) => f.id === id) ?? []);
    if (!tools) return c.figs;
    const q = find.trim().toLowerCase();
    return c.figs.filter((f) => f.name.toLowerCase().includes(q)).sort(ORDER[order][1]);
  }, [c.figs, tools, find, order, moved]);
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

  const place = (id: string, to: number) =>
    setMoved((now) => {
      if (!now) return now;
      const rest = now.filter((x) => x !== id);
      rest.splice(Math.max(0, Math.min(rest.length, to)), 0, id);
      return rest;
    });
  const idAt = (el: Element | null) => el?.closest<HTMLElement>("[data-id]")?.dataset.id;
  /** Moving works with a mouse, a finger, and the arrow keys. */
  const moving = moved && {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      const id = idAt(e.target as Element);
      if (!id) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHeld(id);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!held) return;
      if (e.clientY < 90) window.scrollBy(0, -14);
      if (e.clientY > window.innerHeight - 90) window.scrollBy(0, 14);
      const over = idAt(document.elementFromPoint(e.clientX, e.clientY));
      if (over && over !== held) place(held, moved.indexOf(over));
    },
    onPointerUp: () => setHeld(null),
    onPointerCancel: () => setHeld(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      const id = idAt(e.target as Element);
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!id || !step) return;
      e.preventDefault();
      place(id, moved.indexOf(id) + step);
    },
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
        {moved && (
          <div className="row">
            <button
              type="button"
              className="b [--c:var(--grn)]"
              disabled={busy}
              onClick={() =>
                save(
                  () => arrangeCase(c.id, moved),
                  () => setMoved(null),
                )
              }
            >
              Save this order
            </button>
            <button type="button" className="b" disabled={busy} onClick={() => setMoved(null)}>
              Cancel
            </button>
          </div>
        )}
        {mine && !moved && (
          <div className="row">
            {c.count > 1 && (
              <button
                type="button"
                className="b"
                onClick={() => {
                  setFind("");
                  setOrder("own");
                  setTip(null);
                  setMoved(c.figs.map((f) => f.id));
                }}
              >
                Arrange
              </button>
            )}
            <button type="button" className="b" onClick={() => setChanging(true)}>
              Change case
            </button>
            <button type="button" className="b [--c:var(--grn)]" onClick={() => setAdding([])}>
              Upload photos
            </button>
          </div>
        )}
      </div>
      {tools && !moved && (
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
        <div className={moved ? "arranging" : ""} {...moving}>
          <CaseFrame
            color={c.color}
            scene={c.scene}
            doors={round}
            label={c.name}
            right={`${find ? `${list.length} of ` : ""}${plural(c.count, "figure")}${c.total !== null ? `, ${money(owner.currency, c.total)}` : ""}`}
            view={near ? (prices ? "near" : "near plain") : "whole"}
            rows={near && tools ? 1 : 2}
          >
            {list.map((f) => (
              <div
                key={f.id}
                data-id={f.id}
                className={`slot ${f.id === fresh ? "drop" : ""} ${f.id === held ? "held" : ""}`}
              >
                {f.id === fresh && <Confetti />}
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
                    if (moved) return;
                    setTip(null);
                    setOpenId(f.id);
                  }}
                  {...(!near &&
                    !moved && {
                      onMouseEnter: point(f),
                      onFocus: point(f),
                      onMouseLeave: () => setTip(null),
                      onBlur: () => setTip(null),
                    })}
                >
                  <FigPicture fig={f} small={!near} />
                  <span className="stand" />
                  {near && <FigName>{f.name}</FigName>}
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
            {mine && !find && !moved && (
              <div className="slot">
                <button
                  type="button"
                  className="pic"
                  aria-label="Add a photo here"
                  onClick={() => setAdding([])}
                >
                  <span className="plus">+</span>
                  <span className="stand" />
                  {near && <span className="name none" />}
                  {near && prices && <span className="tag invisible" />}
                </button>
              </div>
            )}
            {!c.count && <Ghosts n={mine ? 11 : 6} />}
          </CaseFrame>
        </div>
      )}
      <p className="muted mt-6">
        {moved
          ? "Drag a figure to its new spot. With a keyboard, use the left and right arrows."
          : mine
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
          onSaved={(id, to) => {
            went.current = to;
            if (to !== c.id) return;
            setFresh(id);
            setRound((n) => n + 1);
          }}
          onClose={() => {
            setAdding(null);
            // the last figure went into another case: show it there
            if (went.current !== c.id) router.push(`/case/${went.current}`);
          }}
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

const PIECES = ["--red", "--yel", "--blu", "--grn", "--vio", "--org"];
/** Little bricks that burst out when a figure lands. */
function Confetti() {
  return (
    <span className="confetti" aria-hidden>
      {Array.from({ length: 26 }, (_, i) => {
        const angle = (i / 26) * Math.PI * 2;
        const far = 70 + ((i * 37) % 60);
        return (
          <i
            key={i}
            style={
              {
                "--c": `var(${PIECES[i % 6]})`,
                "--x": `${Math.round(Math.cos(angle) * far)}px`,
                "--y": `${Math.round(Math.sin(angle) * far - 70)}px`,
                "--r": `${(i * 73) % 360}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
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
  const choose = useCaseChoice(cases);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const picture = useRef<Ready>(null);
  const onReady = useCallback((r: Ready) => {
    picture.current = r;
  }, []);
  const pick = useRef<HTMLInputElement>(null);
  const [opening, setOpening] = useState(false); // saving waits, or the new picture would be left out
  const open = (file: Promise<Blob>) => {
    setOpening(true);
    void file
      .then(openPhoto)
      .then(setPhoto, () => toast.error("That photo could not be opened. Use a JPG or PNG."))
      .finally(() => setOpening(false));
  };
  return (
    <Modal title={fig.name} onClose={onClose}>
      {photo ? (
        <PhotoTools key={photo.width + photo.height * 7} photo={photo} onReady={onReady} />
      ) : (
        <>
          <BigPicture fig={fig} />
          <div className="row">
            <p className="mr-auto">{plural(fig.likes, "like")}</p>
            {fig.kind === "photo" && (
              <button
                type="button"
                className="b [--c:var(--yel)]"
                onClick={() => open(fetch(fig.src).then((r) => r.blob()))}
              >
                Remove background
              </button>
            )}
            <button type="button" className="b" onClick={() => pick.current?.click()}>
              New photo
            </button>
          </div>
          <input
            ref={pick}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => e.target.files?.[0] && open(Promise.resolve(e.target.files[0]))}
          />
        </>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save(
            async () =>
              editFig({
                id: fig.id,
                name: String(f.get("name")),
                price: readPrice(f.get("price")),
                caseId: (await choose(f)).id,
                wanted: f.has("wanted"),
                image: photo ? await picture.current?.() : undefined,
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
          <CasePicker cases={cases} value={fig.caseId} />
        </div>
        <label className="check">
          <input type="checkbox" name="wanted" defaultChecked={fig.wanted} /> I don&apos;t have this one yet
        </label>
        <div className="row mt-7">
          <button className="b [--c:var(--grn)]" disabled={busy || opening}>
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
