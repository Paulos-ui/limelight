import "server-only";
import { Connection } from "@solana/web3.js";
import type { Cluster } from "./cluster";
import { steadyFetch } from "./rpc";

export const ENDPOINTS: Record<Cluster, string> = {
  devnet: process.env.RPC_URL || "https://api.devnet.solana.com",
  mainnet: process.env.MAINNET_RPC_URL || "https://api.mainnet-beta.solana.com",
};

const open = new Map<Cluster, Connection>();

export function connectionFor(cluster: Cluster): Connection {
  const known = open.get(cluster);
  if (known) return known;
  const connection = new Connection(ENDPOINTS[cluster], { commitment: "confirmed", fetch: steadyFetch });
  open.set(cluster, connection);
  return connection;
}
