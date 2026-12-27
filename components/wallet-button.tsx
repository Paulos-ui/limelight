"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { shortAddress } from "@/lib/format";
import { useWalletDialog } from "./wallet-dialog";

export function WalletButton() {
  const { publicKey, connecting } = useWallet();
  const open = useWalletDialog();
  return (
    <button type="button" className="open" onClick={() => open()} aria-haspopup="dialog">
      {publicKey ? shortAddress(publicKey.toBase58()) : connecting ? "Connecting…" : "Connect wallet"}
    </button>
  );
}
