/** Public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel to your real domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "MiniVerse";
export const SITE_DESCRIPTION =
  "Put photos of your minifigures in your own glass cases, keep track of what you spent, and visit other collectors.";
