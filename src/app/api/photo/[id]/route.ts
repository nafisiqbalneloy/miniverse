import { rows } from "@/lib/server/db";
import { getViewer } from "@/lib/server/viewer";

/** Sends one figure photo to people who may see that figure. Add ?s=1 for the small copy. */
export async function GET(r: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const none = () => new Response("Not found", { status: 404 });
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return none();
  const [p] = await rows<{ bytes: Buffer; mime: string; open: boolean; owners: string[] }>(
    `select ${new URL(r.url).searchParams.has("s") ? "coalesce(ph.thumb, ph.bytes)" : "ph.bytes"} as bytes, ph.mime,
       bool_or(p.is_public) as open, array_agg(f.owner_id) as owners
     from photo ph join fig f on f.photo_id = ph.id join profile p on p.user_id = f.owner_id where ph.id = $1 group by ph.id`,
    [id],
  );
  if (!p) return none();
  if (!p.open) {
    const v = await getViewer();
    if (!v || !p.owners.includes(v.id)) return none();
  }
  return new Response(new Uint8Array(p.bytes), {
    headers: {
      "Content-Type": p.mime,
      // a photo never changes, so the browser may keep it for a week
      "Cache-Control": "private, max-age=604800, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
