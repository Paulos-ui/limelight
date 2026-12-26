import "server-only";
import { Connection } from "@solana/web3.js";
import { steadyFetch } from "./rpc";

export const connection = new Connection(process.env.RPC_URL || "https://api.devnet.solana.com", {
  commitment: "confirmed",
  fetch: steadyFetch,
});
