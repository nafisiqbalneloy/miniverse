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
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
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
