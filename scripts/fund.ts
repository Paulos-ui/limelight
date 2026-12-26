import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { balance, devnetConnection, devnetWallet } from "./wallet";

const connection = await devnetConnection();
const wallet = devnetWallet();
console.log("Devnet wallet", wallet.publicKey.toBase58());
console.log("Balance", await balance(connection, wallet), "SOL");

if (process.argv.includes("--airdrop")) {
  try {
    const signature = await connection.requestAirdrop(wallet.publicKey, LAMPORTS_PER_SOL);
    const latest = await connection.getLatestBlockhash();
    await connection.confirmTransaction({ signature, ...latest }, "confirmed");
    console.log("Airdrop confirmed. Balance", await balance(connection, wallet), "SOL");
  } catch (error) {
    console.log("Airdrop refused:", error instanceof Error ? error.message.slice(0, 200) : error);
    process.exitCode = 1;
  }
}
