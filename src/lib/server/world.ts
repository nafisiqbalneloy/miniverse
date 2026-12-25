import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { FIGURES, type FigureKey } from "@/lib/figure/specs";
import {
  ME,
  WALLS,
  type Bundle,
  type Condition,
  type Currency,
  type Friendship,
  type Scene,
  type Status,
  type Swap,
  type World,
} from "@/lib/model";
import { auth } from "./auth";
import { rows } from "./db";
import { slug } from "./names";

export interface Viewer {
  id: string;
  username: string;
}
const pick = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];

/** Who is asking. Makes their profile the first time they come in. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const s = await auth().api.getSession({ headers: await headers() });
  if (!s) return null;
  const { id, name } = s.user;
  const find = async () =>
    (await rows<Viewer>("select user_id as id, username from profile where user_id = $1", [id]))[0];
  const have = await find();
  if (have) return have;
  const base = slug(name);
  for (let i = 0; i < 8; i++) {
    const username =
      i === 0 && base !== "collector" ? base : `${base}${Math.floor(Math.random() * 9000 + 1000)}`;
    await rows(
      "insert into profile (user_id, username, name, avatar, wall) values ($1, $2, $3, $4, $5) on conflict do nothing",
      [
        id,
        username,
        name.trim().slice(0, 40) || "Collector",
        pick(["tiger", "kingfisher", "rani", "clockwork", "nodi", "volt"]),
        pick(WALLS),
      ],
    );
    const made = await find();
    if (made) return made;
  }
  throw new Error("Could not make a profile");
});

/**
 * Loads people for one viewer. This is the only place figures leave the
 * database, so the privacy rules live here: a private price or a note is sent
 * to its owner only, and a closed window sends nothing but the name.
 */
async function people(viewer: string, ids: string[], moreFigs: string[] = []): Promise<Bundle> {
  const me = (id: string) => (id === viewer ? ME : id);
  const [users, figs, series, notes, scenes] = await Promise.all([
    rows<{
      id: string;
      username: string;
      name: string;
      bio: string;
      avatar: string;
      wall: string;
      is_public: boolean;
      lamps: number;
    }>(
      `select p.user_id as id, p.username, p.name, p.bio, p.avatar, p.wall, p.is_public,
         (select count(*)::int from lamp l where l.user_id = p.user_id and l.from_id <> $2) as lamps
       from profile p where p.user_id = any($1) order by array_position($1, p.user_id)`,
      [ids, viewer],
    ),
    rows<{
      id: string;
      owner_id: string;
      name: string;
      series_id: string | null;
      figure: string | null;
      photo_id: string | null;
      status: Status;
      condition: Condition;
      price: string | null;
      price_public: boolean;
      note: string;
    }>(
      `select f.id, f.owner_id, f.name, f.series_id, f.figure, f.photo_id, f.status, f.condition, f.price_public,
         case when f.owner_id = $2 or f.price_public then f.price end as price, case when f.owner_id = $2 then f.note else '' end as note
       from fig f join profile p on p.user_id = f.owner_id
       where (f.owner_id = any($1) and (p.is_public or f.owner_id = $2)) or f.id = any($3::uuid[])
       order by f.created_at desc limit 3000`,
      [ids, viewer, moreFigs],
    ),
    rows<{ id: string; owner_id: string; name: string; total: number; color: string }>(
      "select s.id, s.owner_id, s.name, s.total, s.color from series s join profile p on p.user_id = s.owner_id where s.owner_id = any($1) and (p.is_public or s.owner_id = $2) order by s.created_at desc",
      [ids, viewer],
    ),
    rows<{ id: string; user_id: string; from_id: string; from_name: string; text: string }>(
      `select n.id, n.user_id, n.from_id, w.name as from_name, n.text from note n join profile p on p.user_id = n.user_id join profile w on w.user_id = n.from_id
       where n.user_id = any($1) and (p.is_public or n.user_id = $2) order by n.created_at desc limit 600`,
      [ids, viewer],
    ),
    rows<{
      id: string;
      user_id: string;
      title: string;
      backdrop: Scene["backdrop"];
      cast_list: Scene["cast"];
    }>(
      "select c.id, c.user_id, c.title, c.backdrop, c.cast_list from scene c join profile p on p.user_id = c.user_id where c.user_id = any($1) and (p.is_public or c.user_id = $2) order by c.created_at desc limit 300",
      [ids, viewer],
    ),
  ]);
  const key = (k: string | null, or: FigureKey) => (k && k in FIGURES ? (k as FigureKey) : or);
  return {
    users: users.map((u) => ({
      id: me(u.id),
      username: u.username,
      name: u.name,
      bio: u.bio,
      avatar: key(u.avatar, "comet"),
      wall: u.wall,
      lamps: u.lamps,
      closed: !u.is_public,
    })),
    figs: figs.map((f) => ({
      id: f.id,
      ownerId: me(f.owner_id),
      name: f.name,
      seriesId: f.series_id,
      figure: key(f.figure, "comet"),
      photo: f.photo_id ? `/api/photo/${f.photo_id}` : undefined,
      status: f.status,
      condition: f.condition,
      price: f.price === null ? null : Number(f.price),
      pricePublic: f.price_public,
      note: f.note,
    })),
    series: series.map((s) => ({
      id: s.id,
      ownerId: me(s.owner_id),
      name: s.name,
      total: s.total,
      color: s.color,
    })),
    notes: notes.map((n) => ({
      id: n.id,
      on: me(n.user_id),
      from: me(n.from_id),
      fromName: n.from_name,
      text: n.text,
    })),
    scenes: scenes.map((c) => ({
      id: c.id,
      userId: me(c.user_id),
      title: c.title,
      backdrop: c.backdrop,
      cast: c.cast_list,
    })),
  };
}

/** Everything the signed-in screens need: you, your friends, your offers, and the busiest windows on the street. */
export async function getWorld(viewer: Viewer): Promise<World> {
  const id = viewer.id;
  const [mine, pairs, swaps, lit, street] = await Promise.all([
    rows<{ currency: Currency; is_public: boolean }>(
      "select currency, is_public from profile where user_id = $1",
      [id],
    ),
    rows<{ from_id: string; to_id: string; accepted: boolean }>(
      "select from_id, to_id, accepted from friend where from_id = $1 or to_id = $1",
      [id],
    ),
    rows<{ id: string; from_id: string; to_id: string; give: string; get: string; state: Swap["state"] }>(
      "select id, from_id, to_id, give, get, state from swap where (from_id = $1 or to_id = $1) and state = 'open' order by created_at desc limit 100",
      [id],
    ),
    rows<{ user_id: string }>("select user_id from lamp where from_id = $1", [id]),
    rows<{ id: string }>(
      "select p.user_id as id from profile p where p.is_public and p.user_id <> $1 order by (select count(*) from lamp l where l.user_id = p.user_id) desc, p.created_at desc limit 40",
      [id],
    ),
  ]);
  const friends: Record<string, Friendship> = {};
  for (const p of pairs)
    friends[p.from_id === id ? p.to_id : p.from_id] = p.accepted
      ? "friends"
      : p.from_id === id
        ? "sent"
        : "incoming";
  const ids = [
    ...new Set([
      id,
      ...street.map((s) => s.id),
      ...Object.keys(friends),
      ...swaps.flatMap((s) => [s.from_id, s.to_id]),
    ]),
  ];
  const me = (x: string) => (x === id ? ME : x);
  return {
    ...(await people(
      id,
      ids,
      swaps.flatMap((s) => [s.give, s.get]),
    )),
    swaps: swaps.map((s) => ({
      id: s.id,
      from: me(s.from_id),
      to: me(s.to_id),
      give: s.give,
      get: s.get,
      state: s.state,
    })),
    friends,
    lit: lit.map((l) => l.user_id),
    currency: mine[0].currency,
    isPublic: mine[0].is_public,
  };
}

/** One window by username, for people who are not among the ones already loaded. */
export async function getWindow(viewer: Viewer, username: string): Promise<Bundle> {
  const found = await rows<{ id: string }>("select user_id as id from profile where username = $1", [
    username.toLowerCase(),
  ]);
  return people(
    viewer.id,
    found.map((f) => f.id),
  );
}
export async function searchWindows(viewer: Viewer, q: string): Promise<Bundle> {
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const found = await rows<{ id: string }>(
    "select user_id as id from profile where is_public and (username ilike $1 or name ilike $1) order by created_at limit 20",
    [like],
  );
  return people(
    viewer.id,
    found.map((f) => f.id),
  );
}
