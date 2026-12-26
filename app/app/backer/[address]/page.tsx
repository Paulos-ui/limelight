import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackerProfile } from "@/components/backer-profile";
import { parseAddress } from "@/lib/backer";

export const metadata: Metadata = { title: "A backer" };

export default async function Page({ params }: { params: Promise<{ address: string }> }) {
  const owner = parseAddress((await params).address);
  if (!owner) notFound();
  return <BackerProfile address={owner.toBase58()} />;
}
