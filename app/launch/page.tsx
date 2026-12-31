import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LaunchDesk } from "@/components/launch-desk";
import { Wallets } from "@/components/wallet-provider";
import { EXPERIMENT, findReel } from "@/lib/films";
import { type DeskRecord, readLaunch } from "@/lib/launch";
import { launchDesk } from "@/lib/launch-desk";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Launch desk", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ film?: string }> }) {
  const cluster = launchDesk();
  if (!cluster) notFound();
  const { film } = await searchParams;
  const reel = film ? findReel(film) : EXPERIMENT;
  if (!reel) notFound();
  const record = readLaunch(reel.record) as DeskRecord | null;
  return <Wallets><LaunchDesk key={reel.slug} slug={reel.slug} cluster={cluster} launched={record?.cluster === cluster ? record : null} /></Wallets>;
}
