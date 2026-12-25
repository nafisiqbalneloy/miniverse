import { rows } from "@/lib/server/db";
import { getViewer } from "@/lib/server/world";

/** Sends one figure photo to people who may see that figure. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer || !/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const [p] = await rows<{ bytes: Buffer }>(
    `select ph.bytes from photo ph where ph.id = $1 and exists (
       select 1 from fig f join profile p on p.user_id = f.owner_id where f.photo_id = ph.id and (p.is_public or f.owner_id = $2
         or exists (select 1 from swap s where s.state = 'open' and f.id in (s.give, s.get) and $2 in (s.from_id, s.to_id))))`,
    [id, viewer.id],
  );
  if (!p) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(p.bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
