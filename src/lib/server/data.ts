import "server-only";
import {
  guessScene,
  type Color,
  type Currency,
  type Fig,
  type Friendship,
  type GlassCase,
  type Person,
  type Scene,
} from "@/lib/model";
import { rows } from "./db";
import type { Viewer } from "./viewer";

/**
 * The only place screens read data, so the privacy rules live here:
 * a closed collection is for its owner only, prices go to visitors only when
 * the owner turned them on for that case, and people who blocked each other
 * do not see each other. Account ids never leave the server.
 */
const NOBODY = "";
/** $1 is always the viewer. `p` is the profile being looked at. */
const VISIBLE = `(p.user_id = $1 or (p.is_public and not exists (
  select 1 from block b where (b.from_id = $1 and b.to_id = p.user_id) or (b.from_id = p.user_id and b.to_id = $1))))`;

const FIG = `f.id, f.case_id, f.name, f.photo_id, f.figure, f.status, f.created_at, ph.cut,
  case when f.owner_id = $1 or c.show_prices then f.price end as price,
  (select count(*)::int from fig_like l where l.fig_id = f.id) as likes,
  exists (select 1 from fig_like l where l.fig_id = f.id and l.user_id = $1) as liked`;
interface FigRow {
  id: string;
  case_id: string;
  name: string;
  photo_id: string | null;
  figure: string | null;
  status: string;
  created_at: Date;
  cut: boolean | null;
  price: string | null;
  likes: number;
  liked: boolean;
}
const toFig = (f: FigRow): Fig => {
  const src = f.photo_id
    ? `/api/photo/${f.photo_id}`
    : `/figures/${/^[a-z]+$/.test(f.figure ?? "") ? f.figure : "comet"}.webp`;
  return {
    id: f.id,
    caseId: f.case_id,
    name: f.name,
    src,
    thumb: f.photo_id ? `${src}?s=1` : src,
    kind: f.photo_id ? (f.cut ? "cut" : "photo") : "drawn",
    price: f.price === null ? null : Number(f.price),
    likes: f.likes,
    liked: f.liked,
    wanted: f.status === "wishlist",
    at: f.created_at.getTime(),
  };
};

interface CaseRow {
  id: string;
  owner_id: string;
  name: string;
  color: Color;
  scene: Scene | null;
  show_prices: boolean;
  count: number;
  total: string | null;
  unpriced: number;
}
const CASE = `c.id, c.owner_id, c.name, c.color, c.scene, c.show_prices, count(f.id)::int as count,
  case when c.owner_id = $1 or c.show_prices then coalesce(sum(f.price) filter (where f.status <> 'wishlist'), 0) end as total,
  (count(f.id) filter (where f.price is null and f.status <> 'wishlist'))::int as unpriced`;
const toCase = (c: CaseRow, figs: Fig[]): GlassCase => ({
  id: c.id,
  name: c.name,
  color: c.color,
  scene: c.scene ?? guessScene(c.name),
  count: c.count,
  total: c.total === null ? null : Number(c.total),
  unpriced: c.unpriced,
  showPrices: c.show_prices,
  figs,
});
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Someone's cases, each with its newest figures for the small picture. */
export async function getCases(viewer: Viewer | null, username: string): Promise<GlassCase[]> {
  const v = viewer?.id ?? NOBODY;
  const cases = await rows<CaseRow>(
    `select ${CASE} from glass_case c join profile p on p.user_id = c.owner_id left join fig f on f.case_id = c.id
     where p.username = $2 and ${VISIBLE} group by c.id order by c.created_at`,
    [v, username],
  );
  if (!cases.length) return [];
  const figs = await rows<FigRow>(
    `select ${FIG} from (select *, row_number() over (partition by case_id order by position nulls first, created_at desc, id) as nth from fig where case_id = any($2::uuid[])) f
     join glass_case c on c.id = f.case_id left join photo ph on ph.id = f.photo_id where f.nth <= 40 order by f.nth`,
    [v, cases.map((c) => c.id)],
  );
  return cases.map((c) => toCase(c, figs.filter((f) => f.case_id === c.id).map(toFig)));
}

export interface OpenCase {
  case: GlassCase;
  owner: { name: string; username: string; currency: Currency; isMe: boolean };
}
/** One case with everything in it, newest first. */
export async function getCase(viewer: Viewer | null, id: string): Promise<OpenCase | null> {
  if (!UUID.test(id)) return null;
  const v = viewer?.id ?? NOBODY;
  const [c] = await rows<CaseRow & { owner: string; username: string; currency: Currency }>(
    `select ${CASE}, p.name as owner, p.username, p.currency from glass_case c join profile p on p.user_id = c.owner_id left join fig f on f.case_id = c.id
     where c.id = $2 and ${VISIBLE} group by c.id, p.user_id`,
    [v, id],
  );
  if (!c) return null;
  const figs = await rows<FigRow>(
    `select ${FIG} from fig f join glass_case c on c.id = f.case_id left join photo ph on ph.id = f.photo_id
     where f.case_id = $2 order by f.position nulls first, f.created_at desc, f.id limit 1000`,
    [v, id],
  );
  return {
    case: toCase(c, figs.map(toFig)),
    owner: { name: c.owner, username: c.username, currency: c.currency, isMe: c.owner_id === v },
  };
}

const PERSON = `p.user_id, p.username, p.name, p.bio, p.currency, (select count(*)::int from fig f where f.owner_id = p.user_id) as figures,
  (select case when fr.accepted then 'friends' when fr.from_id = $1 then 'sent' else 'incoming' end from friend fr
   where (fr.from_id = $1 and fr.to_id = p.user_id) or (fr.to_id = $1 and fr.from_id = p.user_id)) as friendship`;
interface PersonRow {
  user_id: string;
  username: string;
  name: string;
  bio: string;
  currency: Currency;
  figures: number;
  friendship: Friendship | null;
}
const toPerson =
  (v: string) =>
  (p: PersonRow): Person => ({
    username: p.username,
    name: p.name,
    bio: p.bio,
    currency: p.currency,
    figures: p.figures,
    friendship: p.friendship ?? "none",
    isMe: p.user_id === v,
  });

export async function getPerson(viewer: Viewer | null, username: string): Promise<Person | null> {
  const v = viewer?.id ?? NOBODY;
  const [p] = await rows<PersonRow>(`select ${PERSON} from profile p where p.username = $2 and ${VISIBLE}`, [
    v,
    username.toLowerCase(),
  ]);
  return p ? toPerson(v)(p) : null;
}
export type Collector = Person & { best: GlassCase | null };
/** Open collections, the liveliest first, each with its fullest case. */
export async function explore(viewer: Viewer | null, q: string): Promise<Collector[]> {
  const v = viewer?.id ?? NOBODY;
  const like = `%${q.slice(0, 40).replace(/[\\%_]/g, "\\$&")}%`;
  const found = await rows<PersonRow>(
    `select ${PERSON} from profile p where ${VISIBLE} and p.user_id <> $1 and (p.username ilike $2 or p.name ilike $2)
       and exists (select 1 from fig f where f.owner_id = p.user_id)
     order by (select max(f.created_at) from fig f where f.owner_id = p.user_id) desc limit 24`,
    [v, like],
  );
  return withBest(viewer, found.map(toPerson(v)));
}
async function withBest(viewer: Viewer | null, people: Person[]): Promise<Collector[]> {
  return Promise.all(
    people.map(async (p) => ({
      ...p,
      best: (await getCases(viewer, p.username)).sort((a, b) => b.count - a.count)[0] ?? null,
    })),
  );
}

/** Friends, and people waiting for an answer. */
export async function getFriends(viewer: Viewer) {
  const all = (
    await rows<PersonRow>(
      `select ${PERSON} from profile p join friend x on (x.from_id = $1 and x.to_id = p.user_id) or (x.to_id = $1 and x.from_id = p.user_id)
       where not exists (select 1 from block b where (b.from_id = $1 and b.to_id = p.user_id) or (b.from_id = p.user_id and b.to_id = $1))
       order by p.name limit 200`,
      [viewer.id],
    )
  ).map(toPerson(viewer.id));
  return {
    friends: await withBest(
      viewer,
      all.filter((p) => p.friendship === "friends"),
    ),
    incoming: all.filter((p) => p.friendship === "incoming"),
    sent: all.filter((p) => p.friendship === "sent"),
  };
}
export async function countRequests(viewer: Viewer) {
  const [r] = await rows<{ n: number }>(
    "select count(*)::int as n from friend where to_id = $1 and not accepted",
    [viewer.id],
  );
  return r.n;
}

export interface News {
  fig: Fig;
  name: string;
  username: string;
  caseName: string;
  at: string;
}
/** What friends added lately. */
export async function getNews(viewer: Viewer): Promise<News[]> {
  const found = await rows<FigRow & { owner: string; username: string; case_name: string }>(
    `select ${FIG}, p.name as owner, p.username, c.name as case_name from fig f
     join glass_case c on c.id = f.case_id join profile p on p.user_id = f.owner_id left join photo ph on ph.id = f.photo_id
     where p.user_id <> $1 and ${VISIBLE} and f.status <> 'wishlist' and exists (select 1 from friend x where x.accepted
       and ((x.from_id = $1 and x.to_id = p.user_id) or (x.to_id = $1 and x.from_id = p.user_id)))
     order by f.created_at desc limit 8`,
    [viewer.id],
  );
  return found.map((f) => ({
    fig: toFig(f),
    name: f.owner,
    username: f.username,
    caseName: f.case_name,
    at: f.created_at.toISOString(),
  }));
}

export async function getBlocked(viewer: Viewer) {
  return rows<{ username: string; name: string }>(
    "select p.username, p.name from block b join profile p on p.user_id = b.to_id where b.from_id = $1 order by p.name",
    [viewer.id],
  );
}
export interface Report {
  id: string;
  reason: string;
  from: string;
  about: string;
  fig: Fig | null;
}
/** Open reports. The page that calls this checks that the viewer is an admin. */
export async function getReports(viewer: Viewer): Promise<Report[]> {
  if (!viewer.isAdmin) return [];
  const found = await rows<FigRow & { rid: string; reason: string; from_name: string; about: string }>(
    `select ${FIG}, r.id as rid, r.reason, w.username as from_name, p.username as about from report r
     join profile w on w.user_id = r.from_id join profile p on p.user_id = r.about_id
     left join fig f on f.id = r.fig_id left join glass_case c on c.id = f.case_id left join photo ph on ph.id = f.photo_id
     where not r.closed order by r.created_at limit 100`,
    [viewer.id],
  );
  return found.map((r) => ({
    id: r.rid,
    reason: r.reason,
    from: r.from_name,
    about: r.about,
    fig: r.id ? toFig(r) : null,
  }));
}
