import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "@fontsource-variable/rubik";
import { Toaster } from "sonner";
import { BrickBurst } from "@/components/brick-burst";
import { Nav } from "@/components/nav";
import { countRequests } from "@/lib/server/data";
import { getViewer } from "@/lib/server/viewer";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const title = "MiniVerse: glass cases for your minifigures";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | MiniVerse" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, title, description: SITE_DESCRIPTION },
};
export const viewport: Viewport = { themeColor: "#dcebfa", viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const me = await getViewer();
  const theme = (await cookies()).get("theme")?.value === "night" ? "night" : "day";
  return (
    <html lang="en" data-theme={theme}>
      <body>
        <div className={`wrap ${me ? "docked" : ""}`}>
          <Nav loggedIn={!!me} requests={me ? await countRequests(me) : 0} theme={theme} />
          <main>{children}</main>
        </div>
        <BrickBurst />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
