/** Where people find the site. Change this when the address changes. */
export const LIVE_URL = "https://miniverse-cases.vercel.app";
/** The address this copy runs on. NEXT_PUBLIC_SITE_URL wins when it is set. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_ENV ? LIVE_URL : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "MiniVerse";
export const SITE_DESCRIPTION =
  "Put photos of your minifigures in your own glass cases, keep track of what you spent, and visit other collectors.";
