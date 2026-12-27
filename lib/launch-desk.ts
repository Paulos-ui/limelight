import type { Cluster } from "./cluster";

/** The launch page exists only where these are set by hand. They are never set on the live site. */
export function launchDesk(env: Record<string, string | undefined> = process.env): Cluster | null {
  if (env.VERCEL || env.LAUNCH_DESK !== "on") return null;
  return env.LAUNCH_CLUSTER === "mainnet" ? "mainnet" : "devnet";
}
