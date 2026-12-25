"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ME,
  type Bundle,
  type Currency,
  type Fig,
  type Friendship,
  type Result,
  type Scene,
  type Series,
  type World,
} from "./model";
import * as server from "./server/actions";

/**
 * What the screens read and change. The server sends the world with every
 * page. A change shows at once, is saved on the server, and is taken back
 * with a message if saving fails.
 */
function merge(w: World, b: Bundle | null): World {
  if (!b) return w;
  const add = <T extends { id: string }>(a: T[], more: T[]) => {
    const have = new Set(a.map((x) => x.id));
    return [...a, ...more.filter((x) => !have.has(x.id))];
  };
  return {
    ...w,
    users: add(w.users, b.users),
    figs: add(w.figs, b.figs),
    series: add(w.series, b.series),
    notes: add(w.notes, b.notes),
    scenes: add(w.scenes, b.scenes),
  };
}

function useStoreValue(fresh: World) {
  const [seen, setSeen] = useState(fresh);
  const [own, setOwn] = useState(fresh);
  const [extra, setExtra] = useState<Bundle | null>(null);
  if (seen !== fresh) {
    setSeen(fresh);
    setOwn(fresh);
  }
  const w = useMemo(() => merge(own, extra), [own, extra]);

  const run = useCallback(
    async (patch: (w: World) => World, call: () => Promise<Result>) => {
      setOwn(patch);
      let r: Result;
      try {
        r = await call();
      } catch {
        r = { ok: false, error: "That was not saved. Check your connection and try again." };
      }
      if (!r.ok) {
        setOwn(seen);
        toast.error(r.error);
      }
      return r.ok;
    },
    [seen],
  );

  return useMemo(() => {
    const id = () => crypto.randomUUID();
    const me = w.users.find((u) => u.id === ME)!;
    const settings = (currency: Currency, isPublic: boolean) =>
      run(
        (x) => ({ ...x, currency, isPublic }),
        () => server.saveSettings({ currency, isPublic }),
      );
    return {
      ...w,
      me,
      myFigs: w.figs.filter((f) => f.ownerId === ME),
      mySeries: w.series.filter((s) => s.ownerId === ME),
      money: (v: number) => `${w.currency}${v.toLocaleString("en-US")}`,
      /** adds people found by search or by address */
      absorb: setExtra,
      setCurrency: (c: Currency) => settings(c, w.isPublic),
      setPublic: (p: boolean) => settings(w.currency, p),
      saveFig(f: Omit<Fig, "id" | "ownerId"> & { id?: string }) {
        const send = { ...f, id: f.id ?? id() };
        const fig: Fig = { ...send, ownerId: ME };
        return run(
          (x) => ({ ...x, figs: f.id ? x.figs.map((y) => (y.id === f.id ? fig : y)) : [fig, ...x.figs] }),
          () => server.saveFig({ ...send, figure: fig.figure ?? "comet", isNew: !f.id }),
        );
      },
      removeFig: (i: string) =>
        run(
          (x) => ({ ...x, figs: x.figs.filter((f) => f.id !== i) }),
          () => server.removeFig(i),
        ),
      addSeries(s: Pick<Series, "name" | "total" | "color">) {
        const n = { ...s, id: id() };
        return run(
          (x) => ({ ...x, series: [{ ...n, ownerId: ME }, ...x.series] }),
          () => server.addSeries(n),
        );
      },
      removeSeries: (i: string) =>
        run(
          (x) => ({
            ...x,
            series: x.series.filter((s) => s.id !== i),
            figs: x.figs.map((f) => (f.seriesId === i ? { ...f, seriesId: null } : f)),
          }),
          () => server.removeSeries(i),
        ),
      addNote(on: string, text: string) {
        const n = { id: id(), on, text };
        return run(
          (x) => ({ ...x, notes: [{ ...n, from: ME, fromName: me.name }, ...x.notes] }),
          () => server.addNote(n),
        );
      },
      removeNote(i: string) {
        setExtra((b) => b && { ...b, notes: b.notes.filter((n) => n.id !== i) });
        return run(
          (x) => ({ ...x, notes: x.notes.filter((n) => n.id !== i) }),
          () => server.removeNote(i),
        );
      },
      addScene(c: Omit<Scene, "id" | "userId">) {
        const n = { ...c, id: id() };
        return run(
          (x) => ({ ...x, scenes: [{ ...n, userId: ME }, ...x.scenes] }),
          () => server.addScene(n),
        );
      },
      removeScene: (i: string) =>
        run(
          (x) => ({ ...x, scenes: x.scenes.filter((c) => c.id !== i) }),
          () => server.removeScene(i),
        ),
      offerSwap(give: string, get: string, to: string) {
        const n = { id: id(), give, get };
        return run(
          (x) => ({ ...x, swaps: [{ ...n, from: ME, to, state: "open" }, ...x.swaps] }),
          () => server.offerSwap(n),
        );
      },
      cancelSwap: (i: string) =>
        run(
          (x) => ({ ...x, swaps: x.swaps.filter((s) => s.id !== i) }),
          () => server.cancelSwap(i),
        ),
      answerSwap: (i: string, yes: boolean) =>
        run(
          (x) => ({ ...x, swaps: x.swaps.filter((s) => s.id !== i) }),
          () => server.answerSwap(i, yes),
        ),
      setFriend: (i: string, v: Exclude<Friendship, "incoming">) =>
        run(
          (x) => ({ ...x, friends: { ...x.friends, [i]: v } }),
          () => server.setFriend(i, v),
        ),
      lightLamp(i: string) {
        const on = !w.lit.includes(i);
        return run(
          (x) => ({ ...x, lit: on ? [...x.lit, i] : x.lit.filter((y) => y !== i) }),
          () => server.lightLamp(i, on),
        );
      },
      saveProfile: (p: { name: string; username: string; bio: string; avatar: typeof me.avatar }) =>
        run(
          (x) => ({ ...x, users: x.users.map((u) => (u.id === ME ? { ...u, ...p } : u)) }),
          () => server.saveProfile(p),
        ),
    };
  }, [w, run]);
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ world, children }: { world: World; children: React.ReactNode }) {
  return <Ctx.Provider value={useStoreValue(world)}>{children}</Ctx.Provider>;
}
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore needs StoreProvider");
  return v;
}
