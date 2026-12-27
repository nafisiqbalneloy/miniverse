import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // photos travel through server actions; the add form shrinks them first
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  // addresses from the first version of the site
  async redirects() {
    return [
      { source: "/collection/:path*", destination: "/dashboard", permanent: false },
      { source: "/series", destination: "/dashboard", permanent: false },
      { source: "/scenes/:path*", destination: "/dashboard", permanent: false },
      { source: "/swap/:path*", destination: "/dashboard", permanent: false },
      { source: "/street", destination: "/explore", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // the cut-out model is large and rarely changes, so browsers keep it
        source: "/cutout/:file",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // these two let the cut-out use several processor cores; everything on the page must come from this site
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
