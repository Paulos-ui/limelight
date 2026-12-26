import { NextResponse } from "next/server";
import { parseAddress, readBacker } from "@/lib/backer";
import { readLaunch } from "@/lib/launch";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ address: string }> }) {
  const owner = parseAddress((await params).address);
  if (!owner) return NextResponse.json({ error: "bad-address" }, { status: 400 });
  const launch = readLaunch();
  if (!launch) return NextResponse.json({ error: "not-launched" }, { status: 404 });
  try {
    return NextResponse.json(await readBacker(launch, owner), {
      headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30" },
    });
  } catch (error) {
    console.error("Backer read failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "devnet-unavailable" }, { status: 502 });
  }
}
