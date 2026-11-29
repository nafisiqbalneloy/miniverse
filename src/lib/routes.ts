/** Pages that need a signed-in user. */
export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/collection",
  "/series",
  "/explore",
  "/settings",
];

export const AUTH_PAGES = ["/login", "/signup"];

export const DEFAULT_SIGNED_IN_PATH = "/dashboard";

export function isProtectedPath(path: string) {
  return PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

/** Only allow redirects to paths inside this site (blocks "//evil.com" tricks). */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return DEFAULT_SIGNED_IN_PATH;
  }
  return next;
}
