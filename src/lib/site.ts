/** Public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel to your real domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const SITE_NAME = "MiniVerse";
export const SITE_DESCRIPTION =
  "MiniVerse is a collection tracker for minifigure collectors. See what you own, what's missing, and what you've spent.";
