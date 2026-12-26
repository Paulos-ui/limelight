import { DynamicBondingCurveClient, SwapMode } from "@meteora-ag/dynamic-bonding-curve-sdk";
import { Connection, LAMPORTS_PER_SOL, PublicKey, Transaction } from "@solana/web3.js";
import BN from "bn.js";
import { CAMPAIGN } from "./campaign";
import { creditInstruction } from "./credits";

const SLIPPAGE_BPS = 100;

/** Turns typed text such as "0.05" into whole units without floating point rounding. */
export function toUnits(value: string, decimals: number): BN | null {
  const match = /^(\d{0,9})(?:\.(\d*))?$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;
  const fraction = match[2] ?? "";
  if (fraction.length > decimals) return null;
  const units = new BN((match[1] || "0") + fraction.padEnd(decimals, "0"));
  return units.isZero() ? null : units;
}

export type Quote = { side: "buy" | "sell"; amountIn: BN; minimumOut: BN; expectedOut: number };

export async function quoteTrade(
  connection: Connection,
  pool: PublicKey,
  side: Quote["side"],
  amountIn: BN,
): Promise<Quote> {
  const client = new DynamicBondingCurveClient(connection, "confirmed");
  const virtualPool = await client.state.getPool(pool);
  if (!virtualPool) throw new Error("The pool was not found on devnet.");
  const config = await client.state.getPoolConfig(virtualPool.poolState.config);
  if (!config) throw new Error("The pool config was not found on devnet.");
  const result = client.pool.swapQuote2({
    virtualPool,
    config,
    swapBaseForQuote: side === "sell",
    // A purchase that crosses the target only spends what is still needed.
    swapMode: side === "buy" ? SwapMode.PartialFill : SwapMode.ExactIn,
    amountIn,
    slippageBps: SLIPPAGE_BPS,
    hasReferral: false,
    eligibleForFirstSwapWithMinFee: false,
    currentPoint: new BN(Math.floor(Date.now() / 1000)),
  });
  const minimumOut = result.minimumAmountOut;
  if (!minimumOut) throw new Error("Meteora returned no price for that amount.");
  const unit = side === "buy" ? 10 ** CAMPAIGN.decimals : LAMPORTS_PER_SOL;
  return { side, amountIn, minimumOut, expectedOut: Number(result.outputAmount.toString()) / unit };
}

export async function buildTrade(
  connection: Connection,
  pool: PublicKey,
  owner: PublicKey,
  quote: Quote,
  creditName = "",
): Promise<Transaction> {
  const client = new DynamicBondingCurveClient(connection, "confirmed");
  const tx = await client.pool.swap2({
    owner,
    payer: owner,
    pool,
    swapBaseForQuote: quote.side === "sell",
    swapMode: quote.side === "buy" ? SwapMode.PartialFill : SwapMode.ExactIn,
    amountIn: quote.amountIn,
    minimumAmountOut: quote.minimumOut,
    referralTokenAccount: null,
  });
  const credit = quote.side === "buy" ? creditInstruction(creditName, owner) : null;
  if (credit) tx.add(credit);
  return tx;
}
