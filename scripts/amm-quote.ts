import { Connection, PublicKey } from "@solana/web3.js";
import { buildPoolSwap, quotePoolSwap } from "../lib/amm";
import { toUnits } from "../lib/trade";
import { readLaunch } from "../lib/launch";

/** Prices and simulates a swap on The Test Reel's locked mainnet pool. Nothing is signed or sent: `npx tsx scripts/amm-quote.ts`. */
const record = readLaunch("experiment.json") as unknown as { permanentPool: string; mint: string; launcher: string };
const conn = new Connection(process.env.MAINNET_RPC_URL || "https://api.mainnet-beta.solana.com", "confirmed");
const pool = new PublicKey(record.permanentPool);
const mint = new PublicKey(record.mint);
const payer = new PublicKey(record.launcher);
for (const side of ["buy", "sell"] as const) {
  const quote = await quotePoolSwap(conn, pool, mint, 6, side, toUnits(side === "buy" ? "0.005" : "10000", side === "buy" ? 9 : 6)!);
  console.log(side, "out", quote.expectedOut, "fee", quote.fee, "impact %", quote.priceImpact.toFixed(2));
  if (side === "buy") {
    const tx = await buildPoolSwap(conn, pool, mint, payer, quote);
    tx.feePayer = payer;
    tx.recentBlockhash = (await conn.getLatestBlockhash()).blockhash;
    const sim = await conn.simulateTransaction(tx.compileMessage(), undefined);
    console.log("simulated buy:", sim.value.err ? `error ${JSON.stringify(sim.value.err)}` : "ok", "| units", sim.value.unitsConsumed);
    if (sim.value.err) console.log((sim.value.logs ?? []).slice(-6).join("\n"));
  }
}
