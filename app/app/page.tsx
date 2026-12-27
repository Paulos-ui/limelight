import type { Metadata } from "next";
import { Shelf } from "@/components/shelf";
import { EXPERIMENT } from "@/lib/films";
import { readLaunch } from "@/lib/launch";

export const metadata: Metadata = { title: "Films to save" };

export default function Page() {
  return <Shelf experimentLive={readLaunch(EXPERIMENT.record) !== null} />;
}
