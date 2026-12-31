import type { Metadata } from "next";
import { ScreeningHome } from "@/components/screening-home";
import { homeRows } from "@/lib/catalogue";
import { liveReels } from "@/lib/reels";

export const metadata: Metadata = { title: "Films" };

export default function Page() {
  return <ScreeningHome rows={homeRows(liveReels())} />;
}
