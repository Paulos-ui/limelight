import { Connection, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import fs from "node:fs";
import path from "node:path";
import { steadyFetch } from "../lib/rpc";

const DEVNET_GENESIS = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
const KEY_FILE = path.resolve(".keys/devnet.json");

/** Loads the throwaway devnet wallet, creating it on first use. The file is ignored by Git. */
export function devnetWallet(): Keypair {
  if (!fs.existsSync(KEY_FILE)) {
    fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true });
    fs.writeFileSync(KEY_FILE, JSON.stringify([...Keypair.generate().secretKey]), { mode: 0o600 });
  }
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(KEY_FILE, "utf8"))));
}

/** Refuses to continue on any cluster other than devnet. */
export async function devnetConnection(): Promise<Connection> {
  const connection = new Connection(process.env.RPC_URL || "https://api.devnet.solana.com", {
    commitment: "confirmed",
    fetch: steadyFetch,
  });
  if ((await connection.getGenesisHash()) !== DEVNET_GENESIS) {
    throw new Error("RPC_URL is not a devnet endpoint. Nothing was sent.");
  }
  return connection;
}

export async function balance(connection: Connection, wallet: Keypair): Promise<number> {
  return (await connection.getBalance(wallet.publicKey)) / LAMPORTS_PER_SOL;
}
