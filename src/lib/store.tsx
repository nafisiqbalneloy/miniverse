"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { FIGS, FRIENDS, ME, POSTS, SERIES, USERS, type Fig, type Friendship, type Post, type Series, type User } from "./demo";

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
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [friends, setFriends] = useState<Record<string, Friendship>>(FRIENDS);
  const [following, setFollowing] = useState<string[]>(["u2"]);
  const [likedShelves, setLikedShelves] = useState<string[]>([]);
  const [currency, setCurrency] = useState<Currency>("৳");
  const [isPublic, setPublic] = useState(true);

  return useMemo(() => {
    const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    const flip = <T extends { id: string; liked: boolean; likes: number }>(id: string) => (x: T): T =>
      x.id === id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x;
    return {
      figs, series, users, posts, friends, following, likedShelves, currency, isPublic,
      me: users.find((u) => u.id === ME)!,
      myFigs: figs.filter((f) => f.ownerId === ME),
      mySeries: series.filter((s) => s.ownerId === ME),
      setCurrency, setPublic, setFigs,
      money: (v: number) => `${currency}${v.toLocaleString("en-US")}`,
      saveFig(f: Omit<Fig, "id" | "ownerId" | "likes" | "liked"> & { id?: string }) {
        if (f.id) { setFigs((l) => l.map((x) => (x.id === f.id ? { ...x, ...f, id: x.id } : x))); return f.id; }
        const id = uid("f");
        setFigs((l) => [{ ...f, id, ownerId: ME, likes: 0, liked: false }, ...l]);
        return id;
      },
      removeFig: (id: string) => setFigs((l) => l.filter((f) => f.id !== id)),
      likeFig: (id: string) => setFigs((l) => l.map(flip<Fig>(id))),
      addSeries(s: Pick<Series, "name" | "total" | "color">) { const id = uid("s"); setSeries((l) => [{ ...s, id, ownerId: ME }, ...l]); return id; },
      share: (figId: string, text: string) => setPosts((l) => [{ id: uid("p"), userId: ME, figId, text, when: "Just now", likes: 0, liked: false, comments: [] }, ...l]),
      likePost: (id: string) => setPosts((l) => l.map(flip<Post>(id))),
      comment: (id: string, text: string) => setPosts((l) => l.map((p) => (p.id === id ? { ...p, comments: [...p.comments, { userId: ME, text }] } : p))),
      setFriend: (id: string, v: Friendship) => setFriends((f) => ({ ...f, [id]: v })),
      follow: (id: string) => setFollowing((l) => toggle(l, id)),
      likeShelf: (id: string) => setLikedShelves((l) => toggle(l, id)),
      saveProfile: (p: Partial<User>) => setUsers((l) => l.map((u) => (u.id === ME ? { ...u, ...p } : u))),
    };
  }, [figs, series, users, posts, friends, following, likedShelves, currency, isPublic]);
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
