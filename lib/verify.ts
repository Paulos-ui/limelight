import type { ParsedTransactionWithMeta } from "@solana/web3.js";

const WRAPPED_SOL = "So11111111111111111111111111111111111111112";

/** Raw token amount the fee payer gained in this transaction. Zero or less means it was not a purchase. */
export function tokensGained(tx: ParsedTransactionWithMeta | null, mint: string): bigint {
  if (!tx?.meta || tx.meta.err) return 0n;
  const buyer = tx.transaction.message.accountKeys.find((key) => key.signer)?.pubkey.toBase58();
  const sum = (balances: typeof tx.meta.postTokenBalances) =>
    (balances ?? [])
      .filter((b) => b.mint === mint && b.owner === buyer)
      .reduce((total, b) => total + BigInt(b.uiTokenAmount.amount), 0n);
  return sum(tx.meta.postTokenBalances) - sum(tx.meta.preTokenBalances);
}

/**
 * One wallet's trade against the pool, or null if the transaction was not one.
 * Positive `lamports` went into the pool, negative came out. `units` is the matching change in tokens.
 */
export function readTrade(
  tx: ParsedTransactionWithMeta | null,
  mint: string,
  owner: string,
): { lamports: bigint; units: bigint } | null {
  if (!tx?.meta || tx.meta.err) return null;
  if (tx.transaction.message.accountKeys.find((key) => key.signer)?.pubkey.toBase58() !== owner) return null;
  const units = tokensGained(tx, mint);
  const poolSol = (balances: typeof tx.meta.postTokenBalances) =>
    (balances ?? [])
      .filter((b) => b.mint === WRAPPED_SOL && b.owner !== owner)
      .reduce((total, b) => total + BigInt(b.uiTokenAmount.amount), 0n);
  const lamports = poolSol(tx.meta.postTokenBalances) - poolSol(tx.meta.preTokenBalances);
  const opposite = (units > 0n && lamports > 0n) || (units < 0n && lamports < 0n);
  return opposite ? { lamports, units } : null;
}
