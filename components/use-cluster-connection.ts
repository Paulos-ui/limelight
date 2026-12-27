"use client";
import { useConnection } from "@solana/wallet-adapter-react";
import { Connection } from "@solana/web3.js";
import { useMemo } from "react";
import type { Cluster } from "@/lib/cluster";

/** The app's shared devnet connection, or mainnet through this site's own route. */
export function useClusterConnection(cluster: Cluster): Connection {
  const { connection } = useConnection();
  return useMemo(
    () => (cluster === "mainnet" ? new Connection(`${location.origin}/api/rpc`, "confirmed") : connection),
    [cluster, connection],
  );
}
