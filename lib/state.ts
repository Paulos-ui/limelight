import "server-only";
import { DynamicBondingCurveClient } from "@meteora-ag/dynamic-bonding-curve-sdk";
import { Connection, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { readCredit } from "./credits";
import type { Launch } from "./launch";
import { steadyFetch } from "./rpc";
import type { CampaignState, Credit } from "./types";
import { tokensGained } from "./verify";

const connection = new Connection(process.env.RPC_URL || "https://api.devnet.solana.com", {
  commitment: "confirmed",
  fetch: steadyFetch,
});
const client = new DynamicBondingCurveClient(connection, "confirmed");
const MAX_CREDITS = 40;

/** Confirmed transactions never change, so each one is checked once per server instance. */
const checked = new Map<string, boolean>();

async function readCredits(pool: PublicKey, mint: string): Promise<Credit[]> {
  const signatures = await connection.getSignaturesForAddress(pool, { limit: 200 });
  const named = signatures
    .filter((s) => !s.err)
    .map((s) => ({ name: readCredit(s.memo), signature: s.signature, time: s.blockTime ?? null }))
    .filter((c): c is Credit => c.name !== null)
    .slice(0, MAX_CREDITS);

  await Promise.all(
    named
      .filter((c) => !checked.has(c.signature))
      .map(async (c) => {
        const tx = await connection.getParsedTransaction(c.signature, {
          commitment: "confirmed",
          maxSupportedTransactionVersion: 0,
        });
        if (tx) checked.set(c.signature, tokensGained(tx, mint) > 0n);
      }),
  );
  return named.filter((c) => checked.get(c.signature));
}

export async function readCampaign(launch: Launch): Promise<CampaignState> {
  const address = new PublicKey(launch.pool);
  const pool = await client.state.getPool(address);
  if (!pool) throw new Error("The pool was not found on devnet.");
  const config = await client.state.getPoolConfig(pool.poolState.config);
  if (!config) throw new Error("The pool config was not found on devnet.");

  const raised = pool.poolState.quoteReserve;
  const target = config.migrationQuoteThreshold;
  const progress = Math.min(1, Number(raised.toString()) / Number(target.toString()));
  return {
    pool: launch.pool,
    mint: launch.mint,
    progress,
    raisedSol: Number(raised.toString()) / LAMPORTS_PER_SOL,
    targetSol: Number(target.toString()) / LAMPORTS_PER_SOL,
    complete: raised.gte(target),
    credits: await readCredits(address, launch.mint),
  };
}
