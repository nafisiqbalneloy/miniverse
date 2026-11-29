import { createBrowserClient } from "@supabase/ssr";

// NEXT_PUBLIC_ variables must be read literally so Next.js can inline them
// into the browser bundle.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
