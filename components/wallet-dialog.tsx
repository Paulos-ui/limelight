"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import Link from "next/link";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Cluster } from "@/lib/cluster";
import { shortAddress } from "@/lib/format";
import { useClusterConnection } from "./use-cluster-connection";

const OpenDialog = createContext<(cluster?: Cluster) => void>(() => undefined);
export const useWalletDialog = () => useContext(OpenDialog);

/** The adapter's own name means nothing to someone holding a phone. */
const label = (name: string) => (name === "Mobile Wallet Adapter" ? "Use a wallet on this phone" : name);

type Props = { children: ReactNode; problem: string; clearProblem: () => void };

/** One place to connect, switch or leave a wallet. Any button in the app can open it. */
export function WalletDialog({ children, problem, clearProblem }: Props) {
  const [cluster, setCluster] = useState<Cluster>("devnet");
  const connection = useClusterConnection(cluster);
  const { wallets, wallet, select, connect, disconnect, connected, connecting, publicKey } = useWallet();
  const dialog = useRef<HTMLDialogElement>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);
  const wasConnected = useRef(false);

  const open = useCallback((next: Cluster = "devnet") => {
    clearProblem();
    setCluster(next);
    setOpened(true);
  }, [clearProblem]);
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (opened && !dialog.current?.open) dialog.current?.showModal();
  }, [opened]);

  useEffect(() => {
    if (connected && !wasConnected.current) dialog.current?.close();
    wasConnected.current = connected;
  }, [connected]);

  useEffect(() => {
    setBalance(null);
    if (!opened || !publicKey) return;
    let active = true;
    connection.getBalance(publicKey).then(
      (lamports) => active && setBalance(lamports / LAMPORTS_PER_SOL),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [connection, opened, publicKey]);

  const available = wallets.filter((w) => w.readyState === "Installed" || w.readyState === "Loadable");
  const choose = (name: (typeof available)[number]["adapter"]["name"]) => {
    clearProblem();
    // Choosing a new wallet connects it. Choosing the same one again needs an explicit call.
    if (wallet?.adapter.name === name) connect().catch(() => undefined);
    else select(name);
  };

  return (
    <OpenDialog.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className="wallet-dialog"
        aria-labelledby="wallet-title"
        onClose={() => setOpened(false)}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {/* Wallets are only known in the browser, so nothing here is drawn on the server. */}
        {opened && <div>
          <h2 id="wallet-title">{connected ? "Your wallet" : "Choose how to pay"}</h2>
          {connected && publicKey ? (
            <>
              <p className="wallet-address">{publicKey.toBase58()}</p>
              <p>{balance === null ? "Reading your balance…" : `${balance.toLocaleString("en", { maximumFractionDigits: 3 })} ${cluster === "devnet" ? "test " : ""}SOL`}</p>
              {cluster === "devnet" && balance !== null && balance < 0.06 && (
                <p>That is too little to pay. Get free test SOL at <a href="https://faucet.solana.com" target="_blank" rel="noreferrer">faucet.solana.com</a>.</p>
              )}
              <Link className="primary" href="/app/profile" onClick={close}>See your profile</Link>
              <button type="button" className="quiet" onClick={() => void disconnect()}>Disconnect {shortAddress(publicKey.toBase58())}</button>
            </>
          ) : (
            <>
              {available.length > 0 ? (
                <ul className="wallet-list">
                  {available.map((w) => (
                    <li key={w.adapter.name}>
                      <button type="button" disabled={connecting} onClick={() => choose(w.adapter.name)}>
                        <img src={w.adapter.icon} alt="" width={32} height={32} />
                        {connecting && wallet?.adapter.name === w.adapter.name ? "Opening your wallet…" : label(w.adapter.name)}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <p>You pay from a wallet app that holds your money. This browser doesn&apos;t have one yet. Install one of these, then reload this page.</p>
                  <ul className="wallet-list">
                    <li><a href="https://phantom.com/download" target="_blank" rel="noreferrer">Get Phantom</a></li>
                    <li><a href="https://solflare.com/download" target="_blank" rel="noreferrer">Get Solflare</a></li>
                  </ul>
                </>
              )}
              <p>
                {cluster === "devnet" ? "This is a test version, so set the wallet to its test network (devnet) first." : "This uses real money (SOL)."}{" "}
                Nothing leaves your wallet until you approve it there.
              </p>
            </>
          )}
          <p className="wallet-problem" role="alert">{problem}</p>
          <button type="button" className="quiet" onClick={close}>Close</button>
        </div>}
      </dialog>
    </OpenDialog.Provider>
  );
}
