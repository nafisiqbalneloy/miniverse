import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_PAGES, DEFAULT_SIGNED_IN_PATH, isProtectedPath } from "@/lib/routes";
import { getSupabaseEnv } from "./env";

/**
 * Runs on every request: keeps the login session fresh and sends
 * signed-out visitors away from private pages. This is a quick first check;
 * pages and the database still verify access themselves.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  const redirectTo = (pathname: string, search = "") => {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.search = search;
    const redirect = NextResponse.redirect(target);
    // keep any refreshed session cookies
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };

  if (!signedIn && isProtectedPath(path)) {
    return redirectTo("/login", `?next=${encodeURIComponent(path)}`);
  }
  if (signedIn && AUTH_PAGES.includes(path)) {
    return redirectTo(DEFAULT_SIGNED_IN_PATH);
  }
  return response;
}
