"use client";
import type { WalletError } from "@solana/wallet-adapter-base";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { type ReactNode, useCallback, useState } from "react";
import { friendlyError } from "@/lib/errors";
import { WalletDialog } from "./wallet-dialog";

const ENDPOINT = process.env.NEXT_PUBLIC_RPC_URL || "https://api.devnet.solana.com";

/** Installed wallets announce themselves through the Wallet Standard, so the adapter list stays empty. */
export function Wallets({ children }: { children: ReactNode }) {
  const [problem, setProblem] = useState("");
  const onError = useCallback((error: WalletError) => setProblem(friendlyError(error)), []);
  const clearProblem = useCallback(() => setProblem(""), []);
  return (
    <ConnectionProvider endpoint={ENDPOINT} config={{ commitment: "confirmed" }}>
      <WalletProvider wallets={[]} autoConnect onError={onError}>
        <WalletDialog problem={problem} clearProblem={clearProblem}>{children}</WalletDialog>
      </WalletProvider>
    </ConnectionProvider>
  );
}
