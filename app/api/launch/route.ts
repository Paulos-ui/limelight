import { PublicKey } from "@solana/web3.js";
import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { findReel } from "@/lib/films";
import { type DeskRecord, type Launch, readLaunch } from "@/lib/launch";
import { launchDesk } from "@/lib/launch-desk";

const SIGNATURE = /^[1-9A-HJ-NP-Za-km-z]{64,90}$/;

/** Records a launch, or the step that finished it, in `data/`. Works only on the machine running the launch desk. */
export async function POST(request: Request) {
  const cluster = launchDesk();
  if (!cluster) return NextResponse.json({ error: "off" }, { status: 404 });
  const body = (await request.json()) as Record<string, string>;
  const reel = findReel(body.film);
  if (!reel) return NextResponse.json({ error: "unknown-film" }, { status: 400 });
  const file = () => path.join(process.cwd(), "data", reel.record);
  const existing = readLaunch(reel.record) as DeskRecord | null;
  if (body.step === "finish") {
    if (!existing || existing.cluster !== cluster) return NextResponse.json({ error: "not-launched" }, { status: 404 });
    if (existing.migrationSignature) return NextResponse.json({ error: "already-finished" }, { status: 409 });
    if (!SIGNATURE.test(body.migrationSignature ?? "")) return NextResponse.json({ error: "bad-finish" }, { status: 400 });
    try {
      const finished: DeskRecord = {
        ...existing,
        migrationSignature: body.migrationSignature!,
        permanentPool: new PublicKey(body.permanentPool!).toBase58(),
        finishedAt: new Date().toISOString(),
      };
      fs.writeFileSync(file(), JSON.stringify(finished, null, 2) + "\n");
      return NextResponse.json(finished);
    } catch {
      return NextResponse.json({ error: "bad-finish" }, { status: 400 });
    }
  }
  if (existing?.cluster === "mainnet") return NextResponse.json({ error: "already-launched" }, { status: 409 });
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
    fs.writeFileSync(file(), JSON.stringify(launch, null, 2) + "\n");
    return NextResponse.json(launch);
  } catch {
    return NextResponse.json({ error: "bad-launch" }, { status: 400 });
  }
}
