import type { Metadata } from "next";
import { StreetScreen } from "@/components/screens/street";

export const metadata: Metadata = { title: "The street" };
export default function Page() {
  return <StreetScreen />;
}
