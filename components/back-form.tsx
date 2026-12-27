"use client";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { NAME_LIMIT } from "@/lib/credits";
import { waitForConfirmation } from "@/lib/confirm";
import { friendlyError } from "@/lib/errors";
import { buildTrade, quoteTrade, toUnits } from "@/lib/trade";
import type { CampaignState } from "@/lib/types";
import Link from "next/link";
import { useClusterConnection } from "./use-cluster-connection";
import { useWalletDialog } from "./wallet-dialog";

type Status =
  | { step: "idle" }
  | { step: "working"; message: string }
  | { step: "done"; message: string; signature: string }
  | { step: "failed"; message: string };

type Props = {
  symbol: string;
  amounts: readonly string[];
  experiment: boolean;
  data: CampaignState | null;
  name: string;
  onName: (name: string) => void;
  onTraded: () => Promise<void>;
};

export function BackForm({ symbol, amounts, experiment, data, name, onName, onTraded }: Props) {
  const cluster = data?.cluster ?? "devnet";
  const real = cluster === "mainnet";
  const connection = useClusterConnection(cluster);
  const { connected, connecting, publicKey, sendTransaction } = useWallet();
  const openWallets = useWalletDialog();
  const [amount, setAmount] = useState(amounts[0]!);
  const [agreed, setAgreed] = useState(false);
  const [holding, setHolding] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ step: "idle" });
  const working = status.step === "working";
  const complete = data?.complete ?? false;

  const readHolding = useCallback(async () => {
    if (!publicKey || !data) return setHolding(null);
    try {
      const account = getAssociatedTokenAddressSync(new PublicKey(data.mint), publicKey);
      setHolding((await connection.getTokenAccountBalance(account, "confirmed")).value.uiAmountString ?? null);
    } catch {
      setHolding(null);
    }
  }, [connection, data?.mint, publicKey]);

  useEffect(() => {
    void readHolding();
  }, [readHolding]);

  async function trade(side: "buy" | "sell", text: string) {
    if (!publicKey || !data || working) return;
    const units = toUnits(text, side === "buy" ? 9 : CAMPAIGN.decimals);
    if (!units) return setStatus({ step: "failed", message: "Enter an amount above zero, for example 0.05." });
    try {
      setStatus({ step: "working", message: "Getting the price from Meteora…" });
      const pool = new PublicKey(data.pool);
      const quote = await quoteTrade(connection, pool, side, units);
      const tx = await buildTrade(connection, pool, publicKey, quote, name);
      const latest = await connection.getLatestBlockhash("confirmed");
      tx.feePayer = publicKey;
      tx.recentBlockhash = latest.blockhash;

      const check = await connection.simulateTransaction(tx);
      if (check.value.err) throw new Error((check.value.logs ?? []).join("\n") || "simulation failed");

      setStatus({ step: "working", message: "Approve it in your wallet…" });
      const signature = await sendTransaction(tx, connection);
      setStatus({ step: "working", message: "Waiting for Solana to confirm…" });
      await waitForConfirmation(connection, signature, latest.lastValidBlockHeight);

      const received = quote.expectedOut.toLocaleString("en", { maximumFractionDigits: side === "buy" ? 0 : 4 });
      setStatus({
        step: "done",
        signature,
        message:
          side === "buy"
            ? `Done. You received about ${received} ${symbol}.`
            : `Sold. About ${received} SOL went back to your wallet.`,
      });
      await Promise.all([onTraded(), readHolding()]);
    } catch (error) {
      setStatus({ step: "failed", message: friendlyError(error, cluster) });
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void trade("buy", amount);
  }

  return (
    <form className="back" onSubmit={submit}>
      <label htmlFor="credit-name">Name for the credits</label>
      <input
        id="credit-name"
        value={name}
        onChange={(e) => onName(e.target.value)}
        maxLength={NAME_LIMIT}
        autoComplete="name"
        aria-describedby="credit-help"
      />
      <p id="credit-help" className="help">
        Optional. It is written on Solana in public and can&apos;t be deleted, so a nickname is fine.
      </p>

      <fieldset disabled={complete}>
        <legend>{real ? "Real SOL to spend" : "Devnet SOL to give"}</legend>
        <div className="amounts">
          {amounts.map((value) => (
            <label key={value}>
              <input type="radio" name="amount" value={value} checked={amount === value} onChange={() => setAmount(value)} />
              <span>{value}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {real && (
        <label className="agree">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I understand this is real money, it pays for no restoration, and I could lose all of it.</span>
        </label>
      )}

      <div className="wallets">
        {connected ? (
          <button type="submit" className="primary" disabled={!data || working || complete || (real && !agreed)}>
            {complete ? "The target is met" : experiment ? `Buy with ${amount} SOL` : `Give ${amount} SOL`}
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => openWallets(cluster)}>
            {connecting ? "Connecting…" : experiment ? "Connect wallet" : "Connect wallet to give"}
          </button>
        )}
      </div>

      {connected && holding && Number(holding) > 0 && !complete && (
        <p className="holding">
          You hold {Number(holding).toLocaleString("en", { maximumFractionDigits: 0 })} {symbol}.{" "}
          <button type="button" className="quiet" disabled={working} onClick={() => void trade("sell", holding)}>
            Sell them all back
          </button>
        </p>
      )}

      <p className={`status ${status.step}`} role="status">
        {status.step !== "idle" && status.message}{" "}
        {status.step === "done" && (
          <a href={explorer("tx", status.signature, cluster)} target="_blank" rel="noreferrer">
            See the transaction
          </a>
        )}{" "}
        {status.step === "done" && <Link href="/app/profile">See your profile</Link>}
      </p>
    </form>
  );
}
