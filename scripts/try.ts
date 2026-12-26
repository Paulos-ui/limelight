import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PublicKey, sendAndConfirmTransaction } from "@solana/web3.js";
import { CAMPAIGN, explorer } from "../lib/campaign";
import { readLaunch } from "../lib/launch";
import { buildTrade, quoteTrade, toUnits } from "../lib/trade";
import { balance, devnetConnection, devnetWallet } from "./wallet";

/** Trades with the real pool from the throwaway wallet: `npx tsx scripts/try.ts buy 0.05 Name` or `sell 1000`. */
const [side, amount = "", ...words] = process.argv.slice(2);
if (side !== "buy" && side !== "sell") throw new Error("Use buy or sell, then an amount.");
const units = toUnits(amount, side === "buy" ? 9 : CAMPAIGN.decimals);
const launch = readLaunch();
if (!units || !launch) throw new Error("Needs an amount above zero and a recorded launch.");

const connection = await devnetConnection();
const wallet = devnetWallet();
const pool = new PublicKey(launch.pool);
const before = await balance(connection, wallet);
const quote = await quoteTrade(connection, pool, side, units);
const tx = await buildTrade(connection, pool, wallet.publicKey, quote, words.join(" "));
const signature = await sendAndConfirmTransaction(connection, tx, [wallet]);
const account = getAssociatedTokenAddressSync(new PublicKey(launch.mint), wallet.publicKey);
const held = (await connection.getTokenAccountBalance(account)).value.uiAmountString;
console.log(side, amount, "expected", quote.expectedOut);
console.log("SOL", before, "->", await balance(connection, wallet), "| tokens held", held);
console.log(explorer("tx", signature));
