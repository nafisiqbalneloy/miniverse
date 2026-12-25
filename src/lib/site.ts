/** Public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel to your real domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "MiniVerse";
export const SITE_DESCRIPTION =
  "MiniVerse is a shelf and a community for minifigure collectors. Show your figures, finish your series and meet other collectors.";
