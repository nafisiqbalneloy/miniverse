"use server";
import { refresh } from "next/cache";
import { z } from "zod";
import { COLORS, CURRENCIES, SCENES, type Result } from "@/lib/model";
import { rows, transaction } from "./db";
import { readImage } from "./names";
import { getViewer, type Viewer } from "./viewer";

/**
 * Everything a signed-in person can change. Each action checks who is asking
 * and what they own; nothing the browser sends is trusted.
 */
class Say extends Error {}
const uuid = z.uuid();
const username = z.string().trim().toLowerCase().min(1).max(20);
const figName = z.string().trim().min(1).max(80);
const price = z.number().min(0).max(99_999_999).nullable();
const caseFields = z.object({
  name: z.string().trim().min(1).max(40),
  color: z.enum(COLORS),
  scene: z.enum(SCENES),
  showPrices: z.boolean(),
});
const image = z.object({
  photo: z.string().max(1_300_000),
  thumb: z.string().max(210_000),
  cut: z.boolean(),
});
type Image = z.infer<typeof image>;

async function act(work: (me: Viewer) => Promise<string | void>): Promise<Result> {
  const v = await getViewer();
  if (!v) return { ok: false, error: "Log in first, then try again." };
  let id: string | void;
  try {
    id = await work(v);
  } catch (e) {
    if (e instanceof Say) return { ok: false, error: e.message };
    if (e instanceof z.ZodError)
      return { ok: false, error: "Something in the form is not right. Check it and try again." };
    console.error(e);
    return { ok: false, error: "That was not saved. Try again in a moment." };
  }
  refresh();
  return id ? { ok: true, id } : { ok: true };
}
/** Stops one person flooding a table. */
async function slow(
  table: "friend" | "fig" | "fig_like" | "report" | "glass_case",
  column: "from_id" | "owner_id" | "user_id",
  me: string,
  max: number,
) {
  const [{ n }] = await rows<{ n: number }>(
    `select count(*)::int as n from ${table} where ${column} = $1 and created_at > now() - interval '1 hour'`,
    [me],
  );
  if (n >= max) throw new Say("That is a lot in one hour. Take a break and try again later.");
}
/** Finds someone else by username, if the two may meet. */
async function other(me: string, name: string, evenBlocked = false) {
  const [p] = await rows<{ id: string; is_public: boolean; blocked: boolean }>(
    `select p.user_id as id, p.is_public, exists (select 1 from block b where (b.from_id = $1 and b.to_id = p.user_id) or (b.from_id = p.user_id and b.to_id = $1)) as blocked
     from profile p where p.username = $2`,
    [me, username.parse(name)],
  );
  if (!p || (p.blocked && !evenBlocked)) throw new Say("That collector is not here any more.");
  if (p.id === me) throw new Say("That is you.");
  return p;
}
async function myCase(me: string, id: string) {
  if (!(await rows("select 1 from glass_case where id = $1 and owner_id = $2", [uuid.parse(id), me])).length)
    throw new Say("That case is gone. Pick another.");
}

export async function makeCase(input: { name: string; color: string; scene: string; showPrices: boolean }) {
  return act(async (me) => {
    const c = caseFields.parse(input);
    const [{ n }] = await rows<{ n: number }>(
      "select count(*)::int as n from glass_case where owner_id = $1",
      [me.id],
    );
    if (n >= 60) throw new Say("You have 60 cases already. Take one down first.");
    const [made] = await rows<{ id: string }>(
      "insert into glass_case (owner_id, name, color, scene, show_prices) values ($1, $2, $3, $4, $5) returning id",
      [me.id, c.name, c.color, c.scene, c.showPrices],
    );
    return made.id;
  });
}
export async function editCase(input: {
  id: string;
  name: string;
  color: string;
  scene: string;
  showPrices: boolean;
}) {
  return act(async (me) => {
    const c = caseFields.extend({ id: uuid }).parse(input);
    await myCase(me.id, c.id);
    await rows(
      "update glass_case set name = $3, color = $4, show_prices = $5, scene = $6 where id = $1 and owner_id = $2",
      [c.id, me.id, c.name, c.color, c.showPrices, c.scene],
    );
  });
}
/** Takes the case down with everything in it. */
export async function removeCase(id: string) {
  return act(async (me) => {
    await rows("delete from glass_case where id = $1 and owner_id = $2", [uuid.parse(id), me.id]);
  });
}

function readPhoto(i: Image) {
  const photo = readImage(i.photo, 900_000),
    thumb = readImage(i.thumb, 150_000);
  if (!photo || !thumb || photo.mime !== thumb.mime)
    throw new Say("That photo could not be saved. Choose another one.");
  return [photo.bytes, thumb.bytes, photo.mime, i.cut];
}
const PHOTO = "insert into photo (bytes, thumb, mime, cut) values ($1, $2, $3, $4) returning id";

export async function addFig(input: { caseId: string; name: string; price: number | null } & Image) {
  return act(async (me) => {
    const f = image.extend({ caseId: uuid, name: figName, price }).parse(input);
    await myCase(me.id, f.caseId);
    await slow("fig", "owner_id", me.id, 300);
    const [{ n }] = await rows<{ n: number }>("select count(*)::int as n from fig where owner_id = $1", [
      me.id,
    ]);
    if (n >= 1000) throw new Say("You can keep 1,000 figures at most.");
    const photo = readPhoto(f);
    return transaction(async (c) => {
      const p = await c.query<{ id: string }>(PHOTO, photo);
      const r = await c.query<{ id: string }>(
        "insert into fig (id, owner_id, case_id, name, price, photo_id, status, condition) values (gen_random_uuid(), $1, $2, $3, $4, $5, 'owned', 'complete') returning id",
        [me.id, f.caseId, f.name, f.price, p.rows[0].id],
      );
      return r.rows[0].id;
    });
  });
}
export async function editFig(input: {
  id: string;
  name: string;
  price: number | null;
  caseId: string;
  wanted: boolean;
  /** a new or cropped photo */
  image?: Image;
}) {
  return act(async (me) => {
    const f = z
      .object({ id: uuid, name: figName, price, caseId: uuid, wanted: z.boolean(), image: image.optional() })
      .parse(input);
    await myCase(me.id, f.caseId);
    const photo = f.image && readPhoto(f.image);
    await transaction(async (c) => {
      const r = await c.query(
        `update fig set name = $3, price = $4, position = case when case_id = $5 then position end, case_id = $5,
           status = case when $6 then 'wishlist' when status = 'wishlist' then 'owned' else status end
         where id = $1 and owner_id = $2`,
        [f.id, me.id, f.name, f.price, f.caseId, f.wanted],
      );
      if (!r.rowCount) throw new Say("That figure is not in your case any more.");
      if (photo) {
        const p = await c.query<{ id: string }>(PHOTO, photo);
        await c.query("update fig set photo_id = $3 where id = $1 and owner_id = $2", [
          f.id,
          me.id,
          p.rows[0].id,
        ]);
      }
    });
  });
}
/** Saves where every figure stands, first to last. */
export async function arrangeCase(caseId: string, ids: string[]) {
  return act(async (me) => {
    await myCase(me.id, caseId);
    await rows(
      `update fig f set position = x.nth from unnest($3::uuid[]) with ordinality as x(id, nth)
       where f.id = x.id and f.case_id = $1 and f.owner_id = $2`,
      [caseId, me.id, z.array(uuid).max(1000).parse(ids)],
    );
  });
}
export async function removeFig(id: string) {
  return act(async (me) => {
    await rows("delete from fig where id = $1 and owner_id = $2", [uuid.parse(id), me.id]);
  });
}

export async function setLike(id: string, on: boolean) {
  return act(async (me) => {
    uuid.parse(id);
    if (!on) {
      await rows("delete from fig_like where fig_id = $1 and user_id = $2", [id, me.id]);
      return;
    }
    await slow("fig_like", "user_id", me.id, 400);
    const r = await rows(
      `insert into fig_like (fig_id, user_id) select f.id, $2 from fig f join profile p on p.user_id = f.owner_id
       where f.id = $1 and f.owner_id <> $2 and p.is_public
         and not exists (select 1 from block b where (b.from_id = $2 and b.to_id = f.owner_id) or (b.from_id = f.owner_id and b.to_id = $2))
       on conflict (fig_id, user_id) do update set created_at = fig_like.created_at returning 1`,
      [id, me.id],
    );
    if (!r.length) throw new Say("You can't like that figure.");
  });
}

/** Ask, accept, or end it. */
export async function setFriend(who: string, want: "sent" | "friends" | "none") {
  return act(async (me) => {
    const p = await other(me.id, who);
    if (want === "none")
      await rows("delete from friend where (from_id = $1 and to_id = $2) or (from_id = $2 and to_id = $1)", [
        me.id,
        p.id,
      ]);
    else if (want === "friends") {
      const r = await rows(
        "update friend set accepted = true where from_id = $2 and to_id = $1 returning 1",
        [me.id, p.id],
      );
      if (!r.length) throw new Say("They took their request back.");
    } else {
      if (!p.is_public) throw new Say("That collection is closed.");
      await slow("friend", "from_id", me.id, 40);
      // if they asked first, asking back makes you friends
      await rows(
        "insert into friend (from_id, to_id) values ($1, $2) on conflict (least(from_id, to_id), greatest(from_id, to_id)) do update set accepted = friend.accepted or friend.from_id = $2",
        [me.id, p.id],
      );
    }
  });
}
/** Two people who blocked each other can't see, like or befriend each other. */
export async function setBlock(who: string, on: boolean) {
  return act(async (me) => {
    const p = await other(me.id, who, true);
    if (!on) {
      await rows("delete from block where from_id = $1 and to_id = $2", [me.id, p.id]);
      return;
    }
    await transaction(async (c) => {
      const both = [me.id, p.id];
      await c.query("insert into block (from_id, to_id) values ($1, $2) on conflict do nothing", both);
      await c.query(
        "delete from friend where (from_id = $1 and to_id = $2) or (from_id = $2 and to_id = $1)",
        both,
      );
      await c.query(
        "delete from fig_like l using fig f where f.id = l.fig_id and ((l.user_id = $1 and f.owner_id = $2) or (l.user_id = $2 and f.owner_id = $1))",
        both,
      );
    });
  });
}
export async function sendReport(input: { username: string; figId: string | null; reason: string }) {
  return act(async (me) => {
    const r = z
      .object({ username, figId: uuid.nullable(), reason: z.string().trim().min(1).max(300) })
      .parse(input);
    const p = await other(me.id, r.username, true);
    await slow("report", "from_id", me.id, 10);
    await rows(
      "insert into report (from_id, about_id, fig_id, reason) values ($1, $2, (select id from fig where id = $3 and owner_id = $2), $4)",
      [me.id, p.id, r.figId, r.reason],
    );
  });
}
export async function closeReport(id: string, removeFigure: boolean) {
  return act(async (me) => {
    if (!me.isAdmin) throw new Say("Only the site owner can do that.");
    uuid.parse(id);
    await rows("update report set closed = true where id = $1", [id]);
    if (removeFigure)
      await rows("delete from fig where id = (select fig_id from report where id = $1)", [id]);
  });
}

export async function saveProfile(input: { name: string; username: string; bio: string }) {
  return act(async (me) => {
    const p = z
      .object({ name: z.string().trim().min(1).max(40), username, bio: z.string().trim().max(120) })
      .parse(input);
    if (!/^[a-z0-9_]{3,20}$/.test(p.username))
      throw new Say("A username is 3 to 20 letters, numbers or underscores.");
    if (
      (await rows("select 1 from profile where username = $1 and user_id <> $2", [p.username, me.id])).length
    )
      throw new Say("That username is taken. Try another.");
    await rows("update profile set name = $2, username = $3, bio = $4 where user_id = $1", [
      me.id,
      p.name,
      p.username,
      p.bio,
    ]);
  });
}
export async function saveSettings(input: { currency: string; isPublic: boolean }) {
  return act(async (me) => {
    const s = z.object({ currency: z.enum(CURRENCIES), isPublic: z.boolean() }).parse(input);
    await rows("update profile set currency = $2, is_public = $3 where user_id = $1", [
      me.id,
      s.currency,
      s.isPublic,
    ]);
  });
}
