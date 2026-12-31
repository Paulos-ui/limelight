import { CpAmm, getTokenProgram } from "@meteora-ag/cp-amm-sdk";
import { NATIVE_MINT } from "@solana/spl-token";
import { type Connection, PublicKey, type Transaction } from "@solana/web3.js";
import type BN from "bn.js";

/** Slippage the trade box allows, in percent. The locked pool is thin, so a small trade can still move the price. */
export const POOL_SLIPPAGE = 1;
const SOL_DECIMALS = 9;

export type PoolSide = "buy" | "sell";

export type PoolQuote = {
  side: PoolSide;
  amountIn: BN;
  minimumOut: BN;
  /** In whole tokens (buy) or whole SOL (sell). */
  expectedOut: number;
  /** In whole SOL. The pool takes its fee in SOL on both sides. */
  fee: number;
  /** Percent the price moves because of this trade. */
  priceImpact: number;
};

/** Which mint goes in and which comes out. SOL is always the other side of the film's token. */
export function direction(side: PoolSide, tokenMint: PublicKey): { input: PublicKey; output: PublicKey } {
  return side === "buy" ? { input: NATIVE_MINT, output: tokenMint } : { input: tokenMint, output: NATIVE_MINT };
}

export function inDecimals(side: PoolSide, tokenDecimals: number): number {
  return side === "buy" ? SOL_DECIMALS : tokenDecimals;
}

export function outDecimals(side: PoolSide, tokenDecimals: number): number {
  return side === "buy" ? tokenDecimals : SOL_DECIMALS;
}

function whole(units: BN, decimals: number): number {
  return Number(units.toString()) / 10 ** decimals;
}

/** Prices a swap on the permanent DAMM v2 pool a finished launch moved into. Reads the chain only; nothing is signed. */
export async function quotePoolSwap(
  connection: Connection,
  pool: PublicKey,
  tokenMint: PublicKey,
  tokenDecimals: number,
  side: PoolSide,
  amountIn: BN,
): Promise<PoolQuote> {
  const amm = new CpAmm(connection);
  const poolState = await amm.fetchPoolState(pool);
  if (!poolState.tokenAMint.equals(tokenMint) || !poolState.tokenBMint.equals(NATIVE_MINT)) {
    throw new Error("This pool does not hold the film's token against SOL.");
  }
  const { absoluteSlot } = await connection.getEpochInfo("confirmed");
  const { input } = direction(side, tokenMint);
  const quote = amm.getQuote({
    inAmount: amountIn,
    inputTokenMint: input,
    slippage: POOL_SLIPPAGE,
    poolState,
    currentTime: Math.floor(Date.now() / 1000),
    currentSlot: absoluteSlot,
    tokenADecimal: tokenDecimals,
    tokenBDecimal: SOL_DECIMALS,
  });
  if (quote.swapOutAmount.isZero()) throw new Error("That amount is too small to trade.");
  return {
    side,
    amountIn,
    minimumOut: quote.minSwapOutAmount,
    expectedOut: whole(quote.swapOutAmount, outDecimals(side, tokenDecimals)),
    fee: whole(quote.totalFee, SOL_DECIMALS),
    priceImpact: Number(quote.priceImpact.toString()),
  };
}

/** Builds the swap. The SDK wraps SOL going in and unwraps it coming out, so the wallet only ever sees SOL. */
export async function buildPoolSwap(
  connection: Connection,
  pool: PublicKey,
  tokenMint: PublicKey,
  owner: PublicKey,
  quote: PoolQuote,
): Promise<Transaction> {
  const amm = new CpAmm(connection);
  const poolState = await amm.fetchPoolState(pool);
  const { input, output } = direction(quote.side, tokenMint);
  return amm.swap({
    payer: owner,
    pool,
    inputTokenMint: input,
    outputTokenMint: output,
    amountIn: quote.amountIn,
    minimumAmountOut: quote.minimumOut,
    tokenAMint: poolState.tokenAMint,
    tokenBMint: poolState.tokenBMint,
    tokenAVault: poolState.tokenAVault,
    tokenBVault: poolState.tokenBVault,
    tokenAProgram: getTokenProgram(poolState.tokenAFlag),
    tokenBProgram: getTokenProgram(poolState.tokenBFlag),
    referralTokenAccount: null,
  });
}
