"use client";
import { useConnection } from "@solana/wallet-adapter-react";
import { Connection } from "@solana/web3.js";
import { useMemo } from "react";
import type { Cluster } from "@/lib/cluster";

/** The app's shared devnet connection, or mainnet through this site's own route. */
export function useClusterConnection(cluster: Cluster): Connection {
  const { connection } = useConnection();
  return useMemo(
    () => (cluster === "mainnet" ? new Connection(`${origin()}/api/rpc`, "confirmed") : connection),
    [cluster, connection],
  );
}

/** The page is first drawn on the server, where there is no address yet. Nothing connects until it reaches the browser. */
function origin(): string {
  return typeof window === "undefined" ? "http://localhost" : window.location.origin;
}
