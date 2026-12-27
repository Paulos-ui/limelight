"use client";
import { deriveDbcPoolAddress, DynamicBondingCurveClient } from "@meteora-ag/dynamic-bonding-curve-sdk";
import { NATIVE_MINT } from "@solana/spl-token";
import { useWallet } from "@solana/wallet-adapter-react";
import { Keypair, PublicKey, type Transaction } from "@solana/web3.js";
import { useState } from "react";
import { explorer } from "@/lib/campaign";
import type { Cluster } from "@/lib/cluster";
import { waitForConfirmation } from "@/lib/confirm";
import { experimentCurve } from "@/lib/curve";
import { friendlyError } from "@/lib/errors";
import { EXPERIMENT } from "@/lib/films";
import { useClusterConnection } from "./use-cluster-connection";
import { useWalletDialog } from "./wallet-dialog";

type Terms = { config: string; configSignature: string };
type Done = Terms & { mint: string; pool: string; poolSignature: string };

/** Launches the experiment from the owner's own wallet. The wallet signs each step; this page never sees its key. */
export function LaunchDesk({ cluster }: { cluster: Cluster }) {
  const connection = useClusterConnection(cluster);
  const { publicKey, signTransaction } = useWallet();
  const openWallets = useWalletDialog();
  const [terms, setTerms] = useState<Terms | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const [typed, setTyped] = useState("");
  const phrase = cluster === "mainnet" ? "REAL SOL" : "TEST";
  const ready = Boolean(publicKey && signTransaction) && typed === phrase && !working;

  async function send(tx: Transaction, extra: Keypair): Promise<string> {
    if (!publicKey || !signTransaction) throw new Error("Connect a wallet first.");
    const latest = await connection.getLatestBlockhash("confirmed");
    tx.feePayer = publicKey;
    tx.recentBlockhash = latest.blockhash;
    const check = await connection.simulateTransaction(tx);
    if (check.value.err) throw new Error((check.value.logs ?? []).join("\n") || "simulation failed");
    setMessage("Read it in your wallet, then approve it there.");
    // The wallet signs first, so it can check the transaction before the new account's signature is added.
    const signed = await signTransaction(tx);
    signed.partialSign(extra);
    const signature = await connection.sendRawTransaction(signed.serialize());
    setMessage("Waiting for Solana to confirm…");
    await waitForConfirmation(connection, signature, latest.lastValidBlockHeight);
    return signature;
  }

  async function run(step: () => Promise<void>) {
    setWorking(true);
    try {
      await step();
    } catch (error) {
      setMessage(`${friendlyError(error, cluster)} ${error instanceof Error ? error.message.slice(0, 300) : ""}`);
    } finally {
      setWorking(false);
    }
  }

  const setRules = () =>
    run(async () => {
      const config = Keypair.generate();
      const client = new DynamicBondingCurveClient(connection, "confirmed");
      const tx = await client.partner.createConfig2({
        config: config.publicKey,
        feeClaimer: publicKey!,
        leftoverReceiver: publicKey!,
        payer: publicKey!,
        quoteMint: NATIVE_MINT,
        ...experimentCurve(EXPERIMENT.targetSol),
      });
      setTerms({ configSignature: await send(tx, config), config: config.publicKey.toBase58() });
      setMessage("The rules are set. Now create the token.");
    });

  const create = () =>
    run(async () => {
      const mint = Keypair.generate();
      const config = new PublicKey(terms!.config);
      const client = new DynamicBondingCurveClient(connection, "confirmed");
      const tx = await client.creator.createPool({
        baseMint: mint.publicKey,
        config,
        name: EXPERIMENT.tokenName,
        symbol: EXPERIMENT.tokenSymbol,
        uri: EXPERIMENT.experiment!.uri,
        payer: publicKey!,
        poolCreator: publicKey!,
      });
      const poolSignature = await send(tx, mint);
      const result: Done = { ...terms!, poolSignature, mint: mint.publicKey.toBase58(), pool: deriveDbcPoolAddress(NATIVE_MINT, mint.publicKey, config).toBase58() };
      setDone(result);
      const saved = await fetch("/api/launch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...result, launcher: publicKey!.toBase58() }),
      });
      setMessage(saved.ok ? "Launched and recorded." : "Launched, but not recorded. Copy the addresses below before you close this page.");
    });

  return (
    <main id="main" className="about launch-desk">
      <h1>Launch desk</h1>
      <p><b>{cluster === "mainnet" ? "Solana mainnet. This spends real SOL and can't be undone." : "Solana devnet. This is a rehearsal with free test SOL."}</b></p>
      <ul>
        <li>Token: {EXPERIMENT.tokenName} ({EXPERIMENT.tokenSymbol}), 1,000,000 of them, and its details can never be changed</li>
        <li>Target: {EXPERIMENT.targetSol} SOL. The price rises 2.25 times from the first token to the target</li>
        <li>Paid out to me: nothing. At the target, everything left after Meteora&apos;s own fees is locked in the permanent pool</li>
        <li>Trading fee: 0.25%, the lowest Meteora allows. My share can be claimed by the wallet that launches</li>
        <li>Cost: about 0.02 SOL</li>
      </ul>
      <p>
        <button type="button" className="primary" onClick={() => openWallets(cluster)}>{publicKey ? `Wallet ${publicKey.toBase58()}` : "Connect the launch wallet"}</button>
      </p>
      <p>
        <label htmlFor="launch-phrase">Type {phrase} to unlock the buttons</label>
        <input id="launch-phrase" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
      </p>
      <p className="share">
        <button type="button" className="primary" disabled={!ready || Boolean(terms)} onClick={() => void setRules()}>1. Set the rules</button>
        <button type="button" className="primary" disabled={!ready || !terms || Boolean(done)} onClick={() => void create()}>2. Create the token</button>
      </p>
      <p role="status">{message}</p>
      {terms && <p>Rules: <a href={explorer("address", terms.config, cluster)}>{terms.config}</a></p>}
      {done && (
        <ul className="addresses">
          <li>Pool: <a href={explorer("address", done.pool, cluster)}>{done.pool}</a></li>
          <li>Token: <a href={explorer("address", done.mint, cluster)}>{done.mint}</a></li>
          <li>Transaction: <a href={explorer("tx", done.poolSignature, cluster)}>{done.poolSignature}</a></li>
        </ul>
      )}
    </main>
  );
}
