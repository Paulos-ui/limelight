import { deriveDbcPoolAddress, DynamicBondingCurveClient } from "@meteora-ag/dynamic-bonding-curve-sdk";
import { NATIVE_MINT } from "@solana/spl-token";
import { Keypair, sendAndConfirmTransaction } from "@solana/web3.js";
import fs from "node:fs";
import { explorer } from "../lib/campaign";
import { experimentCurve, filmCurve } from "../lib/curve";
import { FILMS, findFilm } from "../lib/films";
import { balance, devnetConnection, devnetWallet } from "./wallet";

/** Launches one film from `lib/films.ts`: `npx tsx scripts/launch.ts within-our-gates`. */
const film = findFilm(process.argv[2]);
if (!film) throw new Error(`Name a film: ${FILMS.map(({ slug }) => slug).join(", ")}`);
const OUTPUT = `data/${film.record}`;
if (fs.existsSync(OUTPUT) && !process.argv.includes("--again")) {
  throw new Error(`${OUTPUT} already records a launch. Pass --again to replace it.`);
}

const connection = await devnetConnection();
const wallet = devnetWallet();
const before = await balance(connection, wallet);
console.log(`Wallet ${wallet.publicKey.toBase58()} holds ${before} SOL on devnet`);

const client = new DynamicBondingCurveClient(connection, "confirmed");
const config = Keypair.generate();
const mint = Keypair.generate();

const configTx = await client.partner.createConfig2({
  config: config.publicKey,
  feeClaimer: wallet.publicKey,
  leftoverReceiver: wallet.publicKey,
  payer: wallet.publicKey,
  quoteMint: NATIVE_MINT,
  ...(film.experiment ? experimentCurve(film.targetSol) : filmCurve(film.targetSol)),
});
const configSignature = await sendAndConfirmTransaction(connection, configTx, [wallet, config]);
console.log("Config created", explorer("tx", configSignature));

const poolTx = await client.creator.createPool({
  baseMint: mint.publicKey,
  config: config.publicKey,
  name: film.tokenName,
  symbol: film.tokenSymbol,
  uri: film.experiment?.uri ?? "",
  payer: wallet.publicKey,
  poolCreator: wallet.publicKey,
});
const poolSignature = await sendAndConfirmTransaction(connection, poolTx, [wallet, mint]);
const pool = deriveDbcPoolAddress(NATIVE_MINT, mint.publicKey, config.publicKey);
console.log("Pool created", explorer("tx", poolSignature));

fs.writeFileSync(
  OUTPUT,
  JSON.stringify(
    {
      cluster: "devnet",
      config: config.publicKey.toBase58(),
      mint: mint.publicKey.toBase58(),
      pool: pool.toBase58(),
      launcher: wallet.publicKey.toBase58(),
      configSignature,
      poolSignature,
      launchedAt: new Date().toISOString(),
    },
    null,
    2,
  ) + "\n",
);
console.log("Pool", explorer("address", pool.toBase58()));
console.log("Cost", (before - (await balance(connection, wallet))).toFixed(5), "SOL");
