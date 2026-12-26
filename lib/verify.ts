import type { ParsedTransactionWithMeta } from "@solana/web3.js";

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
