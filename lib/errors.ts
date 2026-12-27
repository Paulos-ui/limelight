import type { Cluster } from "./cluster";

/** Turns wallet and RPC failures into something a backer can act on. */
export function friendlyError(error: unknown, cluster: Cluster = "devnet"): string {
  const real = cluster === "mainnet";
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  if (/reject|denied|cancel/i.test(text)) return "You cancelled it in your wallet. Nothing was sent.";
  if (/insufficient lamports|insufficient funds|no record of a prior credit|AccountNotFound/i.test(text))
    return real
      ? "Your wallet does not have enough SOL for this and the network fee."
      : "Your wallet needs more devnet SOL. Get some free at faucet.solana.com, then try again.";
  if (/slippage/i.test(text)) return "The price moved before your purchase landed. Try again for a fresh price.";
  if (/429|too many requests/i.test(text)) return "The Solana server is busy. Wait a few seconds, then try again.";
  if (/block ?height exceeded|expired/i.test(text))
    return "Solana took too long to confirm. Check your wallet's history before trying again.";
  if (/failed to fetch|network/i.test(text)) return "Could not reach Solana. Check your connection, then try again.";
  return `The purchase could not be completed. Check that your wallet is set to ${real ? "mainnet" : "devnet"}, then try again.`;
}
