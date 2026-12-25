"use server";
import { refresh } from "next/cache";
import { z } from "zod";
import { FIGURES } from "@/lib/figure/specs";
import { ME, SERIES_COLORS, type Bundle, type Result } from "@/lib/model";
import { rows, transaction } from "./db";
import { readJpeg } from "./names";
import { getViewer, searchWindows } from "./world";

/**
 * Everything a signed-in person can change. Each action checks who is asking
 * and what they own; nothing the browser sends is trusted.
 */
class Say extends Error {}
const uuid = z.uuid();
const userId = z.string().min(1).max(64);
const figure = z.string().refine((k) => k in FIGURES);

async function act(work: (me: string) => Promise<void>): Promise<Result> {
  const v = await getViewer();
  if (!v) return { ok: false, error: "You are logged out. Log in and try again." };
  try {
    await work(v.id);
  } catch (e) {
    if (e instanceof Say) return { ok: false, error: e.message };
    if (e instanceof z.ZodError)
      return { ok: false, error: "Something in the form is not right. Check it and try again." };
    console.error(e);
    return { ok: false, error: "That was not saved. Try again in a moment." };
  }
  refresh();
  return { ok: true };
}
/** Stops one person flooding a table. */
async function slow(
  table: "note" | "friend" | "swap" | "scene" | "fig",
  column: string,
  me: string,
  max: number,
) {
  const [{ n }] = await rows<{ n: number }>(
    `select count(*)::int as n from ${table} where ${column} = $1 and created_at > now() - interval '1 hour'`,
    [me],
  );
  if (n >= max) throw new Say("That is a lot in one hour. Take a break and try again later.");
}
async function openWindow(id: string) {
  const [p] = await rows<{ is_public: boolean }>("select is_public from profile where user_id = $1", [id]);
  if (!p?.is_public) throw new Say("That window is closed.");
}

const FigInput = z.object({
  id: uuid,
  isNew: z.boolean(),
  name: z.string().trim().min(1).max(80),
  seriesId: uuid.nullable(),
  figure,
  photo: z.string().max(1_300_000).optional(),
  status: z.enum(["owned", "wishlist", "trade"]),
  condition: z.enum(["sealed", "loose", "complete"]),
  price: z.number().min(0).max(99_999_999).nullable(),
  pricePublic: z.boolean(),
  note: z.string().trim().max(300),
});
export async function saveFig(input: z.input<typeof FigInput>): Promise<Result> {
  return act(async (me) => {
    const f = FigInput.parse(input);
    if (f.isNew) {
      await slow("fig", "owner_id", me, 120);
      const [{ n }] = await rows<{ n: number }>("select count(*)::int as n from fig where owner_id = $1", [
        me,
      ]);
      if (n >= 1000) throw new Say("A shelf holds 1000 figures at most.");
    }
    if (
      f.seriesId &&
      !(await rows("select 1 from series where id = $1 and owner_id = $2", [f.seriesId, me])).length
    )
      throw new Say("That series is gone. Pick another.");
    let bytes: Buffer | null = null;
    if (f.photo?.startsWith("data:")) {
      bytes = readJpeg(f.photo);
      if (!bytes) throw new Say("That photo could not be saved. Choose another one.");
    }
    await transaction(async (c) => {
      const photo = bytes
        ? (await c.query<{ id: string }>("insert into photo (bytes) values ($1) returning id", [bytes]))
            .rows[0].id
        : null;
      const v = [
        f.id,
        me,
        f.name,
        f.seriesId,
        f.figure,
        photo,
        f.status,
        f.condition,
        f.price,
        f.pricePublic,
        f.note,
      ];
      const r = f.isNew
        ? await c.query(
            "insert into fig (id, owner_id, name, series_id, figure, photo_id, status, condition, price, price_public, note) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) on conflict do nothing",
            v,
          )
        : await c.query(
            "update fig set name = $3, series_id = $4, figure = $5, photo_id = coalesce($6, photo_id), status = $7, condition = $8, price = $9, price_public = $10, note = $11 where id = $1 and owner_id = $2",
            v,
          );
      if (!r.rowCount) throw new Say("That figure is not on your shelf any more.");
      if (f.status === "wishlist")
        await c.query("update swap set state = 'no' where state = 'open' and (give = $1 or get = $1)", [
          f.id,
        ]);
    });
  });
}
export async function removeFig(id: string) {
  return act(async (me) => {
    await rows("delete from fig where id = $1 and owner_id = $2", [uuid.parse(id), me]);
  });
}

export async function addSeries(input: { id: string; name: string; total: number; color: string }) {
  return act(async (me) => {
    const s = z
      .object({
        id: uuid,
        name: z.string().trim().min(1).max(60),
        total: z.number().int().min(1).max(200),
        color: z.enum(SERIES_COLORS as [string, ...string[]]),
      })
      .parse(input);
    const [{ n }] = await rows<{ n: number }>("select count(*)::int as n from series where owner_id = $1", [
      me,
    ]);
    if (n >= 200) throw new Say("You have 200 series already. Delete one first.");
    await rows(
      "insert into series (id, owner_id, name, total, color) values ($1, $2, $3, $4, $5) on conflict do nothing",
      [s.id, me, s.name, s.total, s.color],
    );
  });
}
export async function removeSeries(id: string) {
  return act(async (me) => {
    await rows("delete from series where id = $1 and owner_id = $2", [uuid.parse(id), me]);
  });
}

export async function addNote(input: { id: string; on: string; text: string }) {
  return act(async (me) => {
    const n = z.object({ id: uuid, on: userId, text: z.string().trim().min(1).max(120) }).parse(input);
    await openWindow(n.on);
    await slow("note", "from_id", me, 30);
    await rows(
      "insert into note (id, user_id, from_id, text) values ($1, $2, $3, $4) on conflict do nothing",
      [n.id, n.on, me, n.text],
    );
  });
}
/** You can take down a note you wrote, or any note on your own window. */
export async function removeNote(id: string) {
  return act(async (me) => {
    await rows("delete from note where id = $1 and (from_id = $2 or user_id = $2)", [uuid.parse(id), me]);
  });
}

export async function lightLamp(id: string, on: boolean) {
  return act(async (me) => {
    userId.parse(id);
    if (!on) {
      await rows("delete from lamp where user_id = $1 and from_id = $2", [id, me]);
      return;
    }
    if (id === me || id === ME) throw new Say("You can't light a lamp at your own window.");
    await openWindow(id);
    await rows("insert into lamp (user_id, from_id) values ($1, $2) on conflict do nothing", [id, me]);
  });
}

/** Knock, open the door to someone who knocked, or end it. */
export async function setFriend(id: string, want: "sent" | "friends" | "none") {
  return act(async (me) => {
    userId.parse(id);
    if (want === "none")
      await rows("delete from friend where (from_id = $1 and to_id = $2) or (from_id = $2 and to_id = $1)", [
        me,
        id,
      ]);
    else if (want === "friends") {
      const r = await rows(
        "update friend set accepted = true where from_id = $2 and to_id = $1 returning 1",
        [me, id],
      );
      if (!r.length) throw new Say("They are not knocking any more.");
    } else {
      if (id === me || id === ME) throw new Say("That is your own door.");
      await openWindow(id);
      await slow("friend", "from_id", me, 40);
      // if they knocked first, knocking back opens the door
      await rows(
        "insert into friend (from_id, to_id) values ($1, $2) on conflict (least(from_id, to_id), greatest(from_id, to_id)) do update set accepted = friend.accepted or friend.from_id = $2",
        [me, id],
      );
    }
  });
}

export async function addScene(input: unknown) {
  return act(async (me) => {
    const at = z.number().min(0).max(1);
    const c = z
      .object({
        id: uuid,
        title: z.string().trim().max(48),
        backdrop: z.enum(["sunset", "rain", "moon", "fire"]),
        cast: z
          .array(z.object({ figId: uuid, x: at, z: at }))
          .min(1)
          .max(4),
      })
      .parse(input);
    const ids = [...new Set(c.cast.map((a) => a.figId))];
    const own = await rows("select 1 from fig where owner_id = $1 and id = any($2::uuid[])", [me, ids]);
    if (own.length !== ids.length) throw new Say("You can only film figures from your own shelf.");
    await slow("scene", "user_id", me, 30);
    await rows(
      "insert into scene (id, user_id, title, backdrop, cast_list) values ($1, $2, $3, $4, $5) on conflict do nothing",
      [c.id, me, c.title, c.backdrop, JSON.stringify(c.cast)],
    );
  });
}
export async function removeScene(id: string) {
  return act(async (me) => {
    await rows("delete from scene where id = $1 and user_id = $2", [uuid.parse(id), me]);
  });
}

export async function offerSwap(input: { id: string; give: string; get: string }) {
  return act(async (me) => {
    const s = z.object({ id: uuid, give: uuid, get: uuid }).parse(input);
    const figs = await rows<{ id: string; owner_id: string; status: string; is_public: boolean }>(
      "select f.id, f.owner_id, f.status, p.is_public from fig f join profile p on p.user_id = f.owner_id where f.id = any($1::uuid[])",
      [[s.give, s.get]],
    );
    const give = figs.find((f) => f.id === s.give),
      get = figs.find((f) => f.id === s.get);
    if (!give || give.owner_id !== me || give.status === "wishlist")
      throw new Say("You can only give a figure you own.");
    if (!get || get.owner_id === me || get.status === "wishlist" || !get.is_public)
      throw new Say("That figure is not up for a swap any more.");
    await slow("swap", "from_id", me, 30);
    await transaction(async (c) => {
      await c.query("update swap set state = 'no' where from_id = $1 and get = $2 and state = 'open'", [
        me,
        s.get,
      ]);
      await c.query(
        "insert into swap (id, from_id, to_id, give, get) values ($1, $2, $3, $4, $5) on conflict do nothing",
        [s.id, me, get.owner_id, s.give, s.get],
      );
    });
  });
}
export async function cancelSwap(id: string) {
  return act(async (me) => {
    await rows("update swap set state = 'no' where id = $1 and from_id = $2 and state = 'open'", [
      uuid.parse(id),
      me,
    ]);
  });
}
export async function answerSwap(id: string, yes: boolean) {
  return act(async (me) => {
    uuid.parse(id);
    await transaction(async (c) => {
      const s = (
        await c.query<{ from_id: string; give: string; get: string }>(
          "select from_id, give, get from swap where id = $1 and to_id = $2 and state = 'open' for update",
          [id, me],
        )
      ).rows[0];
      if (!s) throw new Say("That offer is gone.");
      if (!yes) {
        await c.query("update swap set state = 'no' where id = $1", [id]);
        return;
      }
      const figs = (
        await c.query<{ id: string; owner_id: string; status: string }>(
          "select id, owner_id, status from fig where id = any($1::uuid[]) order by id for update",
          [[s.give, s.get]],
        )
      ).rows;
      const ok =
        figs.length === 2 &&
        figs.every((f) => f.status !== "wishlist" && f.owner_id === (f.id === s.give ? s.from_id : me));
      if (!ok) throw new Say("One of these figures is not there any more.");
      const move =
        "update fig set owner_id = $2, series_id = null, status = 'owned', price = null, price_public = false, note = '', created_at = now() where id = $1";
      await c.query(move, [s.give, me]);
      await c.query(move, [s.get, s.from_id]);
      await c.query("update swap set state = 'done' where id = $1", [id]);
      await c.query(
        "update swap set state = 'no' where state = 'open' and (give = any($1::uuid[]) or get = any($1::uuid[]))",
        [[s.give, s.get]],
      );
    });
  });
}

export async function saveProfile(input: { name: string; username: string; bio: string; avatar: string }) {
  return act(async (me) => {
    const p = z
      .object({
        name: z.string().trim().min(1).max(40),
        username: z.string().trim().toLowerCase(),
        bio: z.string().trim().max(120),
        avatar: figure,
      })
      .parse(input);
    if (!/^[a-z0-9_]{3,20}$/.test(p.username))
      throw new Say("A username is 3 to 20 letters, numbers or underscores.");
    if ((await rows("select 1 from profile where username = $1 and user_id <> $2", [p.username, me])).length)
      throw new Say("That username is taken. Try another.");
    await rows("update profile set name = $2, username = $3, bio = $4, avatar = $5 where user_id = $1", [
      me,
      p.name,
      p.username,
      p.bio,
      p.avatar,
    ]);
  });
}
export async function saveSettings(input: { currency: string; isPublic: boolean }) {
  return act(async (me) => {
    const s = z.object({ currency: z.enum(["৳", "$", "€"]), isPublic: z.boolean() }).parse(input);
    await rows("update profile set currency = $2, is_public = $3 where user_id = $1", [
      me,
      s.currency,
      s.isPublic,
    ]);
  });
}

export async function findWindows(q: string): Promise<Bundle | null> {
  const v = await getViewer();
  const text = z.string().trim().max(40).safeParse(q);
  return v && text.success && text.data ? searchWindows(v, text.data) : null;
}
