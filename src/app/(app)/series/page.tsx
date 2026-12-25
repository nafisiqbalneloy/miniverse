import type { Metadata } from "next";
import { SeriesScreen } from "@/components/screens/series";

export const metadata: Metadata = { title: "Series" };
export default function Page() {
  return <SeriesScreen />;
}
