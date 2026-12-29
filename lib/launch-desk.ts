import type { Cluster } from "./cluster";

/** The launch page exists only where these are set by hand. They are never set on the live site. */
export function launchDesk(env: Record<string, string | undefined> = process.env): Cluster | null {
  if (env.VERCEL || env.LAUNCH_DESK !== "on") return null;
  return env.LAUNCH_CLUSTER === "mainnet" ? "mainnet" : "devnet";
}

export type FinishState = "waiting" | "ready" | "done";

/** Whether the pool can be moved to its permanent home yet. Amounts are in lamports. */
export function finishState(held: bigint, target: bigint, migrated: boolean): FinishState {
  if (migrated) return "done";
  return held >= target ? "ready" : "waiting";
}
