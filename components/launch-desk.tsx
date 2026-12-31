"use client";
import {
  DAMM_V2_MIGRATION_FEE_ADDRESS,
  deriveDammV2PoolAddress,
  deriveDbcPoolAddress,
  DynamicBondingCurveClient,
  MigrationFeeOption,
} from "@meteora-ag/dynamic-bonding-curve-sdk";
import { NATIVE_MINT } from "@solana/spl-token";
import { useWallet } from "@solana/wallet-adapter-react";
import { Keypair, PublicKey, type Transaction } from "@solana/web3.js";
import { useState } from "react";
import { explorer } from "@/lib/campaign";
import type { Cluster } from "@/lib/cluster";
import { waitForConfirmation } from "@/lib/confirm";
import { experimentCurve } from "@/lib/curve";
import { friendlyError } from "@/lib/errors";
import { findReel } from "@/lib/films";
import type { DeskRecord } from "@/lib/launch";
import { finishState } from "@/lib/launch-desk";
import { useClusterConnection } from "./use-cluster-connection";
import { useWalletDialog } from "./wallet-dialog";

type Terms = { config: string; configSignature: string };
type Done = Terms & { mint: string; pool: string; poolSignature: string };

/** Launches the experiment from the owner's own wallet. The wallet signs each step; this page never sees its key. */
export function LaunchDesk({ slug, cluster, launched }: { slug: string; cluster: Cluster; launched: DeskRecord | null }) {
  const reel = findReel(slug)!;
  const connection = useClusterConnection(cluster);
  const { publicKey, signTransaction } = useWallet();
  const openWallets = useWalletDialog();
  const [terms, setTerms] = useState<Terms | null>(launched && { config: launched.config, configSignature: launched.configSignature });
  const [done, setDone] = useState<Done | null>(launched && { ...launched });
  const [finished, setFinished] = useState<{ migrationSignature: string; permanentPool: string } | null>(
    launched?.migrationSignature && launched.permanentPool ? { migrationSignature: launched.migrationSignature, permanentPool: launched.permanentPool } : null,
  );
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const [typed, setTyped] = useState("");
  const phrase = cluster === "mainnet" ? "REAL SOL" : "TEST";
  const ready = Boolean(publicKey && signTransaction) && typed === phrase && !working;

  async function send(tx: Transaction, ...extras: Keypair[]): Promise<string> {
    if (!publicKey || !signTransaction) throw new Error("Connect a wallet first.");
    const latest = await connection.getLatestBlockhash("confirmed");
    tx.feePayer = publicKey;
    tx.recentBlockhash = latest.blockhash;
    const check = await connection.simulateTransaction(tx);
    if (check.value.err) throw new Error((check.value.logs ?? []).join("\n") || "simulation failed");
    setMessage("Read it in your wallet, then approve it there.");
    // The wallet signs first, so it can check the transaction before the new account's signature is added.
    const signed = await signTransaction(tx);
    if (extras.length) signed.partialSign(...extras);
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
        ...experimentCurve(reel.targetSol, reel.launchFee),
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
        name: reel.tokenName,
        symbol: reel.tokenSymbol,
        uri: reel.experiment!.uri,
        payer: publicKey!,
        poolCreator: publicKey!,
      });
      const poolSignature = await send(tx, mint);
      const result: Done = { ...terms!, poolSignature, mint: mint.publicKey.toBase58(), pool: deriveDbcPoolAddress(NATIVE_MINT, mint.publicKey, config).toBase58() };
      setDone(result);
      const saved = await fetch("/api/launch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...result, film: reel.slug, launcher: publicKey!.toBase58() }),
      });
      setMessage(saved.ok ? "Launched and recorded." : "Launched, but not recorded. Copy the addresses below before you close this page.");
    });

  const finish = () =>
    run(async () => {
      const pool = new PublicKey(done!.pool);
      const client = new DynamicBondingCurveClient(connection, "confirmed");
      const state = await client.state.getPool(pool);
      const config = state && (await client.state.getPoolConfig(state.poolState.config));
      if (!state || !config) throw new Error("The pool was not found.");
      const held = BigInt(state.poolState.quoteReserve.toString());
      const target = BigInt(config.migrationQuoteThreshold.toString());
      const now = finishState(held, target, state.poolState.isMigrated === 1);
      if (now === "waiting") {
        setMessage(`The target isn't met yet: ${Number(held) / 1e9} of ${Number(target) / 1e9} SOL. Finish it once it is.`);
        return;
      }
      if (now === "done") {
        setMessage("This pool is already finished.");
        return;
      }
      const dammConfig = DAMM_V2_MIGRATION_FEE_ADDRESS[MigrationFeeOption.Customizable]!;
      const { transaction, firstPositionNftKeypair, secondPositionNftKeypair } = await client.migration.migrateToDammV2({
        pool,
        payer: publicKey!,
        dammConfig,
      });
      const migrationSignature = await send(transaction, firstPositionNftKeypair, secondPositionNftKeypair);
      const permanentPool = deriveDammV2PoolAddress(dammConfig, new PublicKey(done!.mint), NATIVE_MINT).toBase58();
      setFinished({ migrationSignature, permanentPool });
      const saved = await fetch("/api/launch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ step: "finish", film: reel.slug, migrationSignature, permanentPool }),
      });
      setMessage(saved.ok ? "Finished and recorded. What was raised is now locked for good." : "Finished, but not recorded. Copy the addresses below before you close this page.");
    });

  return (
    <main id="main" className="about launch-desk">
      <h1>Launch desk: {reel.title}</h1>
      <p><b>{cluster === "mainnet" ? "Solana mainnet. This spends real SOL and can't be undone." : "Solana devnet. This is a rehearsal with free test SOL."}</b></p>
      <ul>
        <li>Token: {reel.tokenName} ({reel.tokenSymbol}), 1,000,000 of them, and its details can never be changed</li>
        <li>Target: {reel.targetSol} SOL. The price rises 2.25 times from the first token to the target</li>
        {reel.launchFee && (
          <li>
            Launch fee: {reel.launchFee.startBps / 100}% at launch, falling to {reel.launchFee.endBps / 100}% over the first{" "}
            {reel.launchFee.seconds / 60} minutes, so a bot that buys at once pays half its SOL in fees
          </li>
        )}
        <li>Paid out to me: nothing. At the target, everything left after Meteora&apos;s own fees is locked in the permanent pool</li>
        <li>{reel.launchFee ? "Fee once the permanent pool opens" : "Trading fee"}: 0.25%, the lowest Meteora allows. My share can be claimed by the wallet that launches</li>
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
        <button type="button" className="primary" disabled={!ready || !done || Boolean(finished)} onClick={() => void finish()}>3. Finish the pool</button>
      </p>
      <p>
        Step 3 is for later, once people have filled the target. It moves what was raised into the permanent pool and
        locks it there. Meteora only does this automatically for targets of 10 SOL or more, so it has to be done here.
        Cost: about 0.01 SOL.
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
      {finished && (
        <ul className="addresses">
          <li>Permanent pool: <a href={explorer("address", finished.permanentPool, cluster)}>{finished.permanentPool}</a></li>
          <li>Finishing transaction: <a href={explorer("tx", finished.migrationSignature, cluster)}>{finished.migrationSignature}</a></li>
        </ul>
      )}
    </main>
  );
}
