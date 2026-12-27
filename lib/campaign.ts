import type { Cluster } from "./cluster";

/** Terms of the sample campaign. The launch script writes them on chain; the site reads the results back. */
export const CAMPAIGN = {
  film: "The Evidence of the Film",
  year: 1913,
  studio: "Thanhouser Company",
  tokenName: "Limelight Evidence 1913",
  tokenSymbol: "REEL1",
  decimals: 6,
  totalSupply: 1_000_000,
  /** Devnet SOL raised when the curve completes. Kept small so testers can reach the end. */
  targetSol: 1,
  /** Share of the raise paid to the restoration when the curve completes. */
  restorationPercent: 80,
  tradingFeeBps: 100,
} as const;

/** The film I took all the way to its target, so the end of a rescue can be seen. */
export const RESCUE = {
  film: "Frankenstein",
  year: 1910,
  studio: "Edison Studios",
  tokenName: "Limelight Frankenstein 1910",
  tokenSymbol: "REEL2",
  targetSol: 0.25,
} as const;

export function explorer(kind: "tx" | "address", id: string, cluster: Cluster = "devnet"): string {
  return `https://explorer.solana.com/${kind}/${id}${cluster === "devnet" ? "?cluster=devnet" : ""}`;
}
