import {
  DAMM_V2_MIGRATION_FEE_ADDRESS,
  deriveDammV2PoolAddress,
  deriveDbcPoolAddress,
  DynamicBondingCurveClient,
  MigrationFeeOption,
} from "@meteora-ag/dynamic-bonding-curve-sdk";
import { NATIVE_MINT } from "@solana/spl-token";
import { Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, type Signer, type TokenBalance, type Transaction } from "@solana/web3.js";
import BN from "bn.js";
import fs from "node:fs";
import { explorer, RESCUE } from "../lib/campaign";
import { filmCurve } from "../lib/curve";
import type { Rescue } from "../lib/launch";
import { buildTrade, quoteTrade } from "../lib/trade";
import { balance, devnetConnection, devnetWallet } from "./wallet";

/**
 * Takes one film from launch to payout to its permanent pool: `npx tsx scripts/rescue.ts Name`.
 * Every finished step is saved, so running it again continues from where it stopped.
 */
const OUTPUT = "data/rescue.json";
const name = process.argv.slice(2).join(" ");
const done: Partial<Rescue> = fs.existsSync(OUTPUT) ? JSON.parse(fs.readFileSync(OUTPUT, "utf8")) : {};
const save = (step: Partial<Rescue>) => fs.writeFileSync(OUTPUT, JSON.stringify(Object.assign(done, step), null, 2) + "\n");

const connection = await devnetConnection();
const wallet = devnetWallet();
const client = new DynamicBondingCurveClient(connection, "confirmed");
const before = await balance(connection, wallet);
const send = async (label: string, tx: Transaction, signers: Signer[] = []) => {
  const signature = await sendAndConfirmTransaction(connection, tx, [wallet, ...signers]);
  console.log(label, explorer("tx", signature));
  return signature;
};

if (!done.config) {
  const config = Keypair.generate();
  const tx = await client.partner.createConfig2({
    config: config.publicKey,
    feeClaimer: wallet.publicKey,
    leftoverReceiver: wallet.publicKey,
    payer: wallet.publicKey,
    quoteMint: NATIVE_MINT,
    ...filmCurve(RESCUE.targetSol),
  });
  const configSignature = await send("Terms set", tx, [config]);
  save({ cluster: "devnet", launcher: wallet.publicKey.toBase58(), config: config.publicKey.toBase58(), configSignature });
}
const config = new PublicKey(done.config!);

if (!done.pool) {
  const mint = Keypair.generate();
  const tx = await client.creator.createPool({
    baseMint: mint.publicKey,
    config,
    name: RESCUE.tokenName,
    symbol: RESCUE.tokenSymbol,
    uri: "",
    payer: wallet.publicKey,
    poolCreator: wallet.publicKey,
  });
  const poolSignature = await send("Pool created", tx, [mint]);
  save({
    mint: mint.publicKey.toBase58(),
    pool: deriveDbcPoolAddress(NATIVE_MINT, mint.publicKey, config).toBase58(),
    poolSignature,
    launchedAt: new Date().toISOString(),
  });
}
const pool = new PublicKey(done.pool!);
const mint = new PublicKey(done.mint!);

if (!done.fundedSignature) {
  // Asks for more than the target. The curve only takes what it still needs.
  const quote = await quoteTrade(connection, pool, "buy", new BN(RESCUE.targetSol * 1.1 * LAMPORTS_PER_SOL));
  const fundedSignature = await send("Target reached", await buildTrade(connection, pool, wallet.publicKey, quote, name));
  const state = await client.state.getPool(pool);
  save({ fundedSignature, raisedSol: Number(state!.poolState.quoteReserve.toString()) / LAMPORTS_PER_SOL });
}

if (!done.payoutSignature) {
  const signature = await send("Restoration paid", await client.partner.partnerWithdrawMigrationFee({ pool, sender: wallet.publicKey }));
  const tx = await connection.getParsedTransaction(signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
  const held = (rows: TokenBalance[] | null | undefined) =>
    (rows ?? [])
      .filter((b) => b.mint === NATIVE_MINT.toBase58() && b.owner !== wallet.publicKey.toBase58())
      .reduce((sum, b) => sum + Number(b.uiTokenAmount.amount), 0);
  const paid = held(tx?.meta?.preTokenBalances) - held(tx?.meta?.postTokenBalances);
  save({ payoutSignature: signature, paidSol: paid / LAMPORTS_PER_SOL });
}

if (!done.migrationSignature) {
  const dammConfig = DAMM_V2_MIGRATION_FEE_ADDRESS[MigrationFeeOption.Customizable]!;
  const { transaction, firstPositionNftKeypair, secondPositionNftKeypair } = await client.migration.migrateToDammV2({
    pool,
    payer: wallet.publicKey,
    dammConfig,
  });
  const migrationSignature = await send("Moved to its permanent pool", transaction, [firstPositionNftKeypair, secondPositionNftKeypair]);
  save({
    migrationSignature,
    permanentPool: deriveDammV2PoolAddress(dammConfig, mint, NATIVE_MINT).toBase58(),
    finishedAt: new Date().toISOString(),
  });
}

console.log(done);
console.log("SOL", before, "->", await balance(connection, wallet));
