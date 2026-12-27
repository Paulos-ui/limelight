"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { BackerProfile } from "./backer-profile";
import { useWalletDialog } from "./wallet-dialog";

export function OwnProfile() {
  const { publicKey, connecting } = useWallet();
  const open = useWalletDialog();
  if (publicKey) return <BackerProfile address={publicKey.toBase58()} own />;
  return (
    <main id="main" className="profile">
      <h1>Your profile</h1>
      <p className="lead">
        Connect the wallet you give with. Your profile shows your name in the credits, the frames you helped save and
        every gift you made. It is read from Solana, so there is no account to create.
      </p>
      <button type="button" className="primary" onClick={() => open()}>{connecting ? "Connecting…" : "Connect wallet"}</button>
    </main>
  );
}
