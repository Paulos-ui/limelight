import { NextResponse } from "next/server";
import { canForward } from "@/lib/cluster";
import { ENDPOINTS } from "@/lib/connection";
import { REELS } from "@/lib/films";
import { readLaunch } from "@/lib/launch";
import { launchDesk } from "@/lib/launch-desk";

const MAX_BODY = 20_000;

/** Passes a short list of calls to mainnet, so the endpoint's key stays on the server. Off until the experiment is live. */
export async function POST(request: Request) {
  const live = REELS.some((reel) => readLaunch(reel.record)?.cluster === "mainnet");
  if (!live && launchDesk() !== "mainnet") return NextResponse.json({ error: "off" }, { status: 404 });
  const text = await request.text();
  if (text.length > MAX_BODY) return NextResponse.json({ error: "too-large" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "bad-json" }, { status: 400 });
  }
  if (!canForward(body)) return NextResponse.json({ error: "not-allowed" }, { status: 403 });
  try {
    const reply = await fetch(ENDPOINTS.mainnet, { method: "POST", headers: { "content-type": "application/json" }, body: text });
    return new NextResponse(await reply.text(), { status: reply.status, headers: { "content-type": "application/json" } });
  } catch {
    return NextResponse.json({ error: "mainnet-unavailable" }, { status: 502 });
  }
}
