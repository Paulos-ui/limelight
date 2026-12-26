import type { Metadata } from "next";
import { CampaignApp } from "@/components/campaign-app";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Wallets } from "@/components/wallet-provider";

export const metadata: Metadata = { title: "Save a frame" };

export default function Page() {
  return (
    <Wallets>
      <SiteHeader inApp />
      <CampaignApp />
      <SiteFooter />
    </Wallets>
  );
}
