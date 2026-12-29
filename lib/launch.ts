import fs from "node:fs";
import path from "node:path";
import type { Cluster } from "./cluster";

export type Launch = {
  cluster: Cluster;
  config: string;
  mint: string;
  pool: string;
  launcher: string;
  configSignature: string;
  poolSignature: string;
  launchedAt: string;
};

/** A launch that may have been finished from the launch desk. */
export type DeskRecord = Launch & { fundedSignature?: string; migrationSignature?: string; permanentPool?: string; finishedAt?: string };

/** A launch that reached its target, with the transaction that proves each step. */
export type Rescue = Launch & {
  fundedSignature: string;
  raisedSol: number;
  payoutSignature: string;
  paidSol: number;
  migrationSignature: string;
  permanentPool: string;
  finishedAt: string;
};

function readRecord<T>(name: string): T | null {
  const file = path.join(process.cwd(), "data", name);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as T) : null;
}

/** Null until `npm run launch:devnet` has recorded a real launch. */
export function readLaunch(record = "launch.json"): Launch | null {
  return readRecord<Launch>(record);
}

/** Null until `npm run rescue:devnet` has finished every step. */
export function readRescue(): Rescue | null {
  const rescue = readRecord<Rescue>("rescue.json");
  return rescue?.finishedAt ? rescue : null;
}
