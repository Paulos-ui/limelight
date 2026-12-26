import fs from "node:fs";
import path from "node:path";

export type Launch = {
  cluster: "devnet";
  config: string;
  mint: string;
  pool: string;
  launcher: string;
  configSignature: string;
  poolSignature: string;
  launchedAt: string;
};

/** Null until `npm run launch:devnet` has recorded a real launch. */
export function readLaunch(): Launch | null {
  const file = path.join(process.cwd(), "data", "launch.json");
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Launch) : null;
}
