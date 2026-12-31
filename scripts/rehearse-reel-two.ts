import { deriveDbcPoolAddress, DynamicBondingCurveClient } from "@meteora-ag/dynamic-bonding-curve-sdk";
import { getAssociatedTokenAddressSync, NATIVE_MINT } from "@solana/spl-token";
import { Keypair, type PublicKey, sendAndConfirmTransaction } from "@solana/web3.js";
import { explorer } from "../lib/campaign";
import { experimentCurve } from "../lib/curve";
import { launchFeeBps, SECOND_REEL } from "../lib/films";
import { buildTrade, quoteTrade, toUnits } from "../lib/trade";
import { balance, devnetConnection, devnetWallet } from "./wallet";

/** Rehearses Reel Two on devnet with its real config: launch, buy at once, sell back, buy again later. Writes nothing to data/. */
const connection = await devnetConnection();
const wallet = devnetWallet();
const client = new DynamicBondingCurveClient(connection, "confirmed");
const fee = SECOND_REEL.launchFee!;
console.log("start", await balance(connection, wallet), "devnet SOL");

const config = Keypair.generate();
const configTx = await client.partner.createConfig2({
  config: config.publicKey, feeClaimer: wallet.publicKey, leftoverReceiver: wallet.publicKey, payer: wallet.publicKey,
  quoteMint: NATIVE_MINT, ...experimentCurve(SECOND_REEL.targetSol, fee),
});
console.log("config", explorer("tx", await sendAndConfirmTransaction(connection, configTx, [wallet, config])));

const mint = Keypair.generate();
const poolTx = await client.creator.createPool({
  baseMint: mint.publicKey, config: config.publicKey, name: SECOND_REEL.tokenName, symbol: SECOND_REEL.tokenSymbol,
  uri: SECOND_REEL.experiment!.uri, payer: wallet.publicKey, poolCreator: wallet.publicKey,
});
await sendAndConfirmTransaction(connection, poolTx, [wallet, mint]);
const launched = Date.now();
const pool = deriveDbcPoolAddress(NATIVE_MINT, mint.publicKey, config.publicKey);
console.log("pool", pool.toBase58());

const reserve = async (p: PublicKey) => Number((await client.state.getPool(p))!.poolState.quoteReserve.toString()) / 1e9;

async function buy(label: string) {
  const amount = 0.05;
  const before = await reserve(pool);
  const quote = await quoteTrade(connection, pool, "buy", toUnits(String(amount), 9)!);
  const sig = await sendAndConfirmTransaction(connection, await buildTrade(connection, pool, wallet.publicKey, quote, ""), [wallet]);
  const added = (await reserve(pool)) - before;
  const secs = (Date.now() - launched) / 1000;
  console.log(`${label} at ${secs.toFixed(0)}s: paid ${amount}, pool got ${added.toFixed(5)}, fee taken ${((1 - added / amount) * 100).toFixed(1)}%, site shows ${launchFeeBps(fee, secs) / 100}%`, explorer("tx", sig));
}

await buy("first buy");
const held = (await connection.getTokenAccountBalance(getAssociatedTokenAddressSync(mint.publicKey, wallet.publicKey))).value.uiAmountString!;
const sellQuote = await quoteTrade(connection, pool, "sell", toUnits(held, 6)!);
const sellSig = await sendAndConfirmTransaction(connection, await buildTrade(connection, pool, wallet.publicKey, sellQuote), [wallet]);
console.log(`sold back ${held} tokens for about ${sellQuote.expectedOut.toFixed(5)} SOL`, explorer("tx", sellSig));
await new Promise((r) => setTimeout(r, 75_000));
await buy("second buy");
console.log("end", await balance(connection, wallet), "devnet SOL");
