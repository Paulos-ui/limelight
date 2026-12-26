"use client";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { NAME_LIMIT } from "@/lib/credits";
import { friendlyError } from "@/lib/errors";
import { buildTrade, quoteTrade, toUnits } from "@/lib/trade";
import type { CampaignState } from "@/lib/types";

const AMOUNTS = ["0.05", "0.125", "0.25"];

type Status =
  | { step: "idle" }
  | { step: "working"; message: string }
  | { step: "done"; message: string; signature: string }
  | { step: "failed"; message: string };

type Props = {
  data: CampaignState | null;
  name: string;
  onName: (name: string) => void;
  onTraded: () => Promise<void>;
};

export function BackForm({ data, name, onName, onTraded }: Props) {
  const { connection } = useConnection();
  const { wallets, wallet, select, connect, disconnect, connected, connecting, publicKey, sendTransaction } = useWallet();
  const [amount, setAmount] = useState(AMOUNTS[0]!);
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
      setStatus({ step: "working", message: "Waiting for devnet to confirm…" });
      const result = await connection.confirmTransaction({ signature, ...latest }, "confirmed");
      if (result.value.err) throw new Error("The transaction failed on chain. Your tokens did not move.");

      const received = quote.expectedOut.toLocaleString("en", { maximumFractionDigits: side === "buy" ? 0 : 4 });
      setStatus({
        step: "done",
        signature,
        message:
          side === "buy"
            ? `Done. You received about ${received} ${CAMPAIGN.tokenSymbol}.`
            : `Sold. About ${received} SOL went back to your wallet.`,
      });
      await Promise.all([onTraded(), readHolding()]);
    } catch (error) {
      setStatus({ step: "failed", message: friendlyError(error) });
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void trade("buy", amount);
  }

  const available = wallets.filter((w) => w.readyState === "Installed" || w.readyState === "Loadable");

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
        <legend>Devnet SOL to give</legend>
        <div className="amounts">
          {AMOUNTS.map((value) => (
            <label key={value}>
              <input type="radio" name="amount" value={value} checked={amount === value} onChange={() => setAmount(value)} />
              <span>{value}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {!connected ? (
        <div className="wallets">
          {available.length === 0 ? (
            <p>
              No Solana wallet found in this browser. Install one such as Phantom or Solflare, switch it to devnet, then
              reload this page.
            </p>
          ) : wallet ? (
            <>
              <button type="button" className="primary" disabled={connecting} onClick={() => connect().catch((e) => setStatus({ step: "failed", message: friendlyError(e) }))}>
                {connecting ? "Connecting…" : `Connect ${wallet.adapter.name}`}
              </button>
              <button type="button" className="quiet" onClick={() => void disconnect()}>
                Choose another wallet
              </button>
            </>
          ) : (
            available.map((w) => (
              <button type="button" className="primary" key={w.adapter.name} onClick={() => select(w.adapter.name)}>
                Use {w.adapter.name}
              </button>
            ))
          )}
        </div>
      ) : (
        <div className="wallets">
          <button type="submit" className="primary" disabled={!data || working || complete}>
            {complete ? "Every frame is saved" : `Give ${amount} SOL`}
          </button>
          <button type="button" className="quiet" onClick={() => void disconnect()}>
            Disconnect {publicKey?.toBase58().slice(0, 4)}…{publicKey?.toBase58().slice(-4)}
          </button>
        </div>
      )}

      {connected && holding && Number(holding) > 0 && !complete && (
        <p className="holding">
          You hold {Number(holding).toLocaleString("en", { maximumFractionDigits: 0 })} {CAMPAIGN.tokenSymbol}.{" "}
          <button type="button" className="quiet" disabled={working} onClick={() => void trade("sell", holding)}>
            Sell them all back
          </button>
        </p>
      )}

      <p className={`status ${status.step}`} role="status">
        {status.step !== "idle" && status.message}{" "}
        {status.step === "done" && (
          <a href={explorer("tx", status.signature)} target="_blank" rel="noreferrer">
            See the transaction
          </a>
        )}
      </p>
    </form>
  );
}
