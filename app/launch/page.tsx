import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LaunchDesk } from "@/components/launch-desk";
import { Wallets } from "@/components/wallet-provider";
import { launchDesk } from "@/lib/launch-desk";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Launch desk", robots: { index: false } };

export default function Page() {
  const cluster = launchDesk();
  if (!cluster) notFound();
  return <Wallets><LaunchDesk cluster={cluster} /></Wallets>;
}
