"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { FIGS, FRIENDS, ME, NOTES, SCENES, SERIES, SWAPS, USERS, type Fig, type Friendship, type Note, type Scene, type Series, type Swap, type User } from "./demo";

/**
 * Everything the screens read and change. For now it lives in the page's
 * memory, so a reload starts over. The backend step swaps the insides of
 * this file for real database calls and the screens stay the same.
 */
export type Currency = "৳" | "$" | "€";
let next = 100;
const uid = (p: string) => `${p}${next++}`;

function useStoreValue() {
  const [figs, setFigs] = useState<Fig[]>(FIGS);
  const [series, setSeries] = useState<Series[]>(SERIES);
  const [users, setUsers] = useState<User[]>(USERS);
  const [notes, setNotes] = useState<Note[]>(NOTES);
  const [scenes, setScenes] = useState<Scene[]>(SCENES);
  const [swaps, setSwaps] = useState<Swap[]>(SWAPS);
  const [friends, setFriends] = useState<Record<string, Friendship>>(FRIENDS);
  /** windows where I lit a lamp */
  const [lit, setLit] = useState<string[]>([]);
  const [currency, setCurrency] = useState<Currency>("৳");
  const [isPublic, setPublic] = useState(true);

  return useMemo(() => {
    return {
      figs, series, users, notes, scenes, swaps, friends, lit, currency, isPublic,
      me: users.find((u) => u.id === ME)!,
      myFigs: figs.filter((f) => f.ownerId === ME),
      mySeries: series.filter((s) => s.ownerId === ME),
      setCurrency, setPublic, setFigs,
      money: (v: number) => `${currency}${v.toLocaleString("en-US")}`,
      saveFig(f: Omit<Fig, "id" | "ownerId"> & { id?: string }) {
        if (f.id) { setFigs((l) => l.map((x) => (x.id === f.id ? { ...x, ...f, id: x.id } : x))); return f.id; }
        const id = uid("f");
        setFigs((l) => [{ ...f, id, ownerId: ME }, ...l]);
        return id;
      },
      removeFig: (id: string) => setFigs((l) => l.filter((f) => f.id !== id)),
      addSeries(s: Pick<Series, "name" | "total" | "color">) { const id = uid("s"); setSeries((l) => [{ ...s, id, ownerId: ME }, ...l]); return id; },
      addNote: (on: string, text: string) => setNotes((l) => [{ id: uid("n"), on, from: ME, text }, ...l]),
      addScene: (c: Omit<Scene, "id" | "userId">) => setScenes((l) => [{ ...c, id: uid("c"), userId: ME }, ...l]),
      removeScene: (id: string) => setScenes((l) => l.filter((c) => c.id !== id)),
      offerSwap: (give: string, get: string) => setSwaps((l) => [{ id: uid("w"), from: ME, give, get, state: "open" }, ...l]),
      answerSwap(id: string, yes: boolean) {
        const w = swaps.find((x) => x.id === id)!;
        setSwaps((l) => l.map((x) => (x.id === id ? { ...x, state: yes ? "done" : "no" } : x)));
        if (yes) {
          const move = (f: Fig, ownerId: string): Fig => ({ ...f, ownerId, seriesId: null, status: "owned", price: null, pricePublic: false, note: "" });
          setFigs((l) => l.map((f) => (f.id === w.give ? move(f, ME) : f.id === w.get ? move(f, w.from) : f)));
        }
      },
      setFriend: (id: string, v: Friendship) => setFriends((f) => ({ ...f, [id]: v })),
      lightLamp: (id: string) => setLit((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])),
      saveProfile: (p: Partial<User>) => setUsers((l) => l.map((u) => (u.id === ME ? { ...u, ...p } : u))),
    };
  }, [figs, series, users, notes, scenes, swaps, friends, lit, currency, isPublic]);
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
}
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore needs StoreProvider");
  return v;
}
