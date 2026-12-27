import { PublicKey } from "@solana/web3.js";
import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { EXPERIMENT } from "@/lib/films";
import { type Launch, readLaunch } from "@/lib/launch";
import { launchDesk } from "@/lib/launch-desk";

/** Records a finished launch in `data/`. Works only on the machine running the launch desk. */
export async function POST(request: Request) {
  const cluster = launchDesk();
  if (!cluster) return NextResponse.json({ error: "off" }, { status: 404 });
  if (readLaunch(EXPERIMENT.record)?.cluster === "mainnet") return NextResponse.json({ error: "already-launched" }, { status: 409 });
  const body = (await request.json()) as Record<string, string>;
  try {
    const launch: Launch = {
      cluster,
      config: new PublicKey(body.config!).toBase58(),
      mint: new PublicKey(body.mint!).toBase58(),
      pool: new PublicKey(body.pool!).toBase58(),
      launcher: new PublicKey(body.launcher!).toBase58(),
      configSignature: String(body.configSignature),
      poolSignature: String(body.poolSignature),
      launchedAt: new Date().toISOString(),
    };
    fs.writeFileSync(path.join(process.cwd(), "data", EXPERIMENT.record), JSON.stringify(launch, null, 2) + "\n");
    return NextResponse.json(launch);
  } catch {
    return NextResponse.json({ error: "bad-launch" }, { status: 400 });
  }
}
