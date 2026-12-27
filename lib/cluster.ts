export type Cluster = "devnet" | "mainnet";

/** Calls the browser needs on mainnet. The site forwards only these, so its endpoint can't be used for anything else. */
export const FORWARDED = new Set([
  "getAccountInfo", "getBalance", "getBlockHeight", "getEpochInfo", "getLatestBlockhash", "getMinimumBalanceForRentExemption",
  "getMultipleAccounts", "getSignatureStatuses", "getTokenAccountBalance", "sendTransaction", "simulateTransaction",
]);

export function canForward(body: unknown): body is { method: string } {
  return typeof body === "object" && body !== null && !Array.isArray(body) && FORWARDED.has((body as { method?: string }).method ?? "");
}
