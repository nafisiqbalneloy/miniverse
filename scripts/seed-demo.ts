/**
 * Creates (or refreshes) the demo account and fills it with sample data.
 * Run with:  npm run seed
 *
 * Needs these in .env.local (never commit them):
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DEMO_PASSWORD
 * The service role key bypasses security rules, so it is only ever used here,
 * on your own computer, and never in the website code.
 */
import { createClient } from "@supabase/supabase-js";
import { DEMO_SERIES } from "../src/lib/demo-data";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const password = process.env.DEMO_PASSWORD;
  const email = process.env.DEMO_EMAIL ?? "demo@miniverse.app";

  if (!url || !serviceKey || !password) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY or DEMO_PASSWORD in .env.local",
    );
    process.exit(1);
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Find or create the demo user
  let userId: string;
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (created.error) {
    const list = await admin.auth.admin.listUsers({ perPage: 1000 });
    const existing = list.data?.users.find((u) => u.email === email);
    if (!existing) throw created.error;
    userId = existing.id;
    await admin.auth.admin.updateUserById(userId, { password });
  } else {
    userId = created.data.user.id;
  }

  // 2. Clear old demo data, make the profile public
  await admin.from("minifigs").delete().eq("user_id", userId);
  await admin.from("series").delete().eq("user_id", userId);
  const profile = await admin
    .from("profiles")
    .update({
      username: "demo",
      display_name: "Demo Collector",
      bio: "A sample collection so you can see how MiniVerse looks when it is full.",
      is_public: true,
    })
    .eq("id", userId);
  if (profile.error) throw profile.error;

  // 3. Insert series and figures, spreading created_at over recent days
  let dayOffset = 0;
  for (const s of DEMO_SERIES) {
    const inserted = await admin
      .from("series")
      .insert({ user_id: userId, name: s.name, total_count: s.total, year: s.year })
      .select("id")
      .single();
    if (inserted.error) throw inserted.error;

    const rows = s.figures.map(([name, status, condition, price, notes]) => {
      dayOffset += 1;
      return {
        user_id: userId,
        series_id: inserted.data.id,
        name,
        theme: s.name,
        year: s.year,
        status,
        condition,
        price_paid: price,
        notes: notes ?? null,
        created_at: new Date(Date.now() - dayOffset * 86_400_000).toISOString(),
      };
    });
    const figs = await admin.from("minifigs").insert(rows);
    if (figs.error) throw figs.error;
  }

  console.log(`Demo account ready: ${email}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
