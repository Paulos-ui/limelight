import type { Metadata } from "next";
import { ScreeningHome } from "@/components/screening-home";
import { homeRows } from "@/lib/catalogue";
import { EXPERIMENT } from "@/lib/films";
import { readLaunch } from "@/lib/launch";

export const metadata: Metadata = { title: "Films" };

export default function Page() {
  return <ScreeningHome rows={homeRows(readLaunch(EXPERIMENT.record) !== null)} />;
}
