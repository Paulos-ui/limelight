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
import { frameLabel, framesWorth } from "@/lib/format";
import { FRAME_COUNT } from "@/lib/frames";
import { type LaunchFee, launchFeeBps } from "@/lib/films";
import Link from "next/link";
import { FundingBar } from "./funding-bar";
import { useClusterConnection } from "./use-cluster-connection";
import type { CampaignView } from "./use-campaign";
import { useWalletDialog } from "./wallet-dialog";

type Status =
  | { step: "idle" }
  | { step: "working"; message: string }
  | { step: "done"; message: string; signature: string }
  | { step: "failed"; message: string };

type Props = {
  problem: CampaignView["problem"];
  symbol: string;
  title: string;
  amounts: readonly string[];
  experiment: boolean;
  data: CampaignState | null;
  name: string;
  onName: (name: string) => void;
  onTraded: () => Promise<void>;
  launchFee?: LaunchFee;
  launchedAt?: string;
};

export function PayBox({ symbol, title, problem, amounts, experiment, data, name, onName, onTraded, launchFee, launchedAt }: Props) {
  const cluster = data?.cluster ?? "devnet";
  const real = cluster === "mainnet";
  const connection = useClusterConnection(cluster);
  const { connected, connecting, publicKey, sendTransaction } = useWallet();
  const openWallets = useWalletDialog();
  const [amount, setAmount] = useState(amounts[0]!);
  const [agreed, setAgreed] = useState(false);
  const [holding, setHolding] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ step: "idle" });
  const [estimate, setEstimate] = useState<number | null>(null);
  const working = status.step === "working";
  const complete = data?.complete ?? false;
  const feeNow = useLaunchFee(launchFee, launchedAt);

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

  useEffect(() => {
    setEstimate(null);
    const units = toUnits(amount, 9);
    if (!data || data.complete || !units) return;
    let active = true;
    quoteTrade(connection, new PublicKey(data.pool), "buy", units).then(
      (quote) => active && setEstimate(quote.expectedOut),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [amount, connection, data?.pool, data?.raisedSol, data?.complete]);

  async function trade(side: "buy" | "sell", text: string) {
    if (!publicKey || !data || working) return;
    const units = toUnits(text, side === "buy" ? 9 : CAMPAIGN.decimals);
    if (!units) return setStatus({ step: "failed", message: "Enter an amount above zero, for example 0.05." });
    try {
      setStatus({ step: "working", message: "Preparing your payment…" });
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
      setStatus({ step: "working", message: "Confirming your payment…" });
      await waitForConfirmation(connection, signature, latest.lastValidBlockHeight);

      const received = quote.expectedOut.toLocaleString("en", { maximumFractionDigits: side === "buy" ? 0 : 4 });
      setStatus({
        step: "done",
        signature,
        message:
          side === "buy"
            ? `Thank you. Your payment went through and you received about ${received} supporter tokens.`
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

  const frames = framesWorth(Number(amount) * 0.99, data?.targetSol ?? 0, FRAME_COUNT);
  return (
    <form className="pay" id="pay" onSubmit={submit}>
      <h2>{experiment ? "Run the test" : `Help save ${title}`}</h2>
      <FundingBar data={data} problem={problem} experiment={experiment} />

      <fieldset disabled={complete}>
        <legend>Choose an amount</legend>
        <div className="amounts">
          {amounts.map((value) => (
            <label key={value}>
              <input type="radio" name="amount" value={value} checked={amount === value} onChange={() => setAmount(value)} />
              <span>{value} SOL</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="credit-name">Name for the credits (optional)</label>
      <input id="credit-name" value={name} onChange={(e) => onName(e.target.value)} maxLength={NAME_LIMIT} autoComplete="name" aria-describedby="credit-help" />
      <p id="credit-help" className="help">Anyone can see it and it can&apos;t be removed later, so a nickname is fine.</p>

      <dl className="summary">
        <div><dt>You pay</dt><dd>{amount} {real ? "SOL" : "test SOL"}</dd></div>
        {feeNow !== null && <div><dt>Launch fee now</dt><dd>{feeNow / 100}%</dd></div>}
        {!experiment && <div><dt>This covers</dt><dd>{frames > 0 ? frameLabel(frames) : "Working it out"}</dd></div>}
        <div><dt>You receive</dt><dd>{estimate === null ? "Supporter tokens" : `About ${estimate.toLocaleString("en", { maximumFractionDigits: 0 })} supporter tokens`}</dd></div>
      </dl>

      {feeNow !== null && launchFee && feeNow > launchFee.endBps && (
        <p className="warn">The launch fee is still falling, and selling back pays it too. Waiting a few minutes costs you less.</p>
      )}

      {real && (
        <label className="agree">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I understand this is real money, it pays for no restoration, and I could lose all of it.</span>
        </label>
      )}

      <div className="pay-action">
        {connected ? (
          <button type="submit" className="primary" disabled={!data || working || complete || (real && !agreed)}>
            {complete ? "The target is met" : working ? "Please wait…" : `Pay ${amount} ${real ? "SOL" : "test SOL"}`}
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => openWallets(cluster)}>
            {connecting ? "Opening your wallet…" : "Continue to pay"}
          </button>
        )}
      </div>

      <p className={`status ${status.step}`} role="status">
        {status.step !== "idle" && status.message}{" "}
        {status.step === "done" && <a href={explorer("tx", status.signature, cluster)} target="_blank" rel="noreferrer">See your receipt</a>}{" "}
        {status.step === "done" && <Link href="/app/profile">See your profile</Link>}
      </p>

      {connected && holding && Number(holding) > 0 && !complete && (
        <p className="holding">
          You hold {Number(holding).toLocaleString("en", { maximumFractionDigits: 0 })} supporter tokens ({symbol}).{" "}
          <button type="button" className="quiet" disabled={working} onClick={() => void trade("sell", holding)}>Sell them back</button>
        </p>
      )}
      <p className="small">
        {real ? "This uses real money." : "This is a test version. You pay with free test money, so it costs you nothing."} Supporter
        tokens are a thank-you, not an investment, and may be worth nothing.
      </p>
      <details className="small">
        <summary>How do I pay?</summary>
        <p>
          You pay from a Solana wallet, an app such as Phantom or Solflare that holds your money. It shows you the amount
          first, and nothing leaves it until you approve.{" "}
          {!real && <>Set the wallet to its test network, called devnet, and get free test SOL at <a href="https://faucet.solana.com" target="_blank" rel="noreferrer">faucet.solana.com</a>.</>}
        </p>
      </details>
    </form>
  );
}

/** The launch fee right now, updated every few seconds while it is still falling. Null when the film has none. */
function useLaunchFee(fee: LaunchFee | undefined, launchedAt: string | undefined): number | null {
  // Starts at 0 so the server and the browser draw the same thing; the clock is read once the page is in the browser.
  const [now, setNow] = useState(0);
  const start = launchedAt ? Date.parse(launchedAt) : NaN;
  const done = !fee || Number.isNaN(start) || (now > 0 && now - start > fee.seconds * 1000);
  useEffect(() => {
    setNow(Date.now());
    if (done) return;
    const timer = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(timer);
  }, [done]);
  if (!fee || Number.isNaN(start) || now === 0) return null;
  return launchFeeBps(fee, (now - start) / 1000);
}
