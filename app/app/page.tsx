import type { Metadata } from "next";
import { CampaignApp } from "@/components/campaign-app";

export const metadata: Metadata = { title: "Save a frame" };

export default function Page() {
  return <CampaignApp />;
}
