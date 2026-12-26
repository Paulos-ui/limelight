import { PublicKey } from "@solana/web3.js";
import { NextResponse } from "next/server";
import { readRescue } from "@/lib/launch";
import { readCredits } from "@/lib/state";

export const dynamic = "force-dynamic";

/** Names for the end credits, checked against the finished film's transactions. */
export async function GET() {
  const rescue = readRescue();
  if (!rescue) return NextResponse.json({ error: "not-finished" }, { status: 404 });
  try {
    return NextResponse.json(
      { credits: await readCredits(new PublicKey(rescue.pool), rescue.mint) },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" } },
    );
  } catch (error) {
    console.error("Premiere credits failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "devnet-unavailable" }, { status: 502 });
  }
}
