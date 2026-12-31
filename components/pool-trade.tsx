"use client";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useCallback, useEffect, useState } from "react";
import { buildPoolSwap, type PoolQuote, type PoolSide, quotePoolSwap } from "@/lib/amm";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import type { Cluster } from "@/lib/cluster";
import { waitForConfirmation } from "@/lib/confirm";
import { friendlyError } from "@/lib/errors";
import { toUnits } from "@/lib/trade";
import { useClusterConnection } from "./use-cluster-connection";
import { useWalletDialog } from "./wallet-dialog";

type Status =
  | { step: "idle" }
  | { step: "working"; message: string }
  | { step: "done"; message: string; signature: string }
  | { step: "failed"; message: string };

const BUY_AMOUNTS = ["0.002", "0.005", "0.01"];
/** Above this the trade box warns that the trade itself moves the price a lot. */
const HIGH_IMPACT = 5;

type Props = { cluster: Cluster; pool: string; mint: string; symbol: string };

/** Buy or sell the film's token on the permanent pool after the launch has finished. The pool's liquidity stays locked. */
export function PoolTrade({ cluster, pool, mint, symbol }: Props) {
  const real = cluster === "mainnet";
  const connection = useClusterConnection(cluster);
  const { connected, connecting, publicKey, sendTransaction } = useWallet();
  const openWallets = useWalletDialog();
  const [side, setSide] = useState<PoolSide>("buy");
  const [amount, setAmount] = useState(BUY_AMOUNTS[0]!);
  const [holding, setHolding] = useState<string | null>(null);
  const [quote, setQuote] = useState<PoolQuote | null>(null);
  const [agreed, setAgreed] = useState(!real);
  const [status, setStatus] = useState<Status>({ step: "idle" });
  const working = status.step === "working";
  const poolKey = new PublicKey(pool);
  const mintKey = new PublicKey(mint);

  const readHolding = useCallback(async () => {
    if (!publicKey) return setHolding(null);
    try {
      const account = getAssociatedTokenAddressSync(mintKey, publicKey);
      setHolding((await connection.getTokenAccountBalance(account, "confirmed")).value.uiAmountString ?? null);
    } catch {
      setHolding("0");
    }
  }, [connection, mint, publicKey]);

  useEffect(() => {
    void readHolding();
  }, [readHolding]);

  const sellAmount = holding && Number(holding) > 0 ? holding : null;
  const text = side === "buy" ? amount : sellAmount;

  useEffect(() => {
    setQuote(null);
    const units = text ? toUnits(text, side === "buy" ? 9 : CAMPAIGN.decimals) : null;
    if (!units) return;
    let active = true;
    quotePoolSwap(connection, poolKey, mintKey, CAMPAIGN.decimals, side, units).then(
      (next) => active && setQuote(next),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [connection, pool, mint, side, text]);

  async function trade() {
    if (!publicKey || !text || working) return;
    const units = toUnits(text, side === "buy" ? 9 : CAMPAIGN.decimals);
    if (!units) return;
    try {
      setStatus({ step: "working", message: "Getting a fresh price…" });
      const fresh = await quotePoolSwap(connection, poolKey, mintKey, CAMPAIGN.decimals, side, units);
      const tx = await buildPoolSwap(connection, poolKey, mintKey, publicKey, fresh);
      const latest = await connection.getLatestBlockhash("confirmed");
      tx.feePayer = publicKey;
      tx.recentBlockhash = latest.blockhash;
      const check = await connection.simulateTransaction(tx);
      if (check.value.err) throw new Error((check.value.logs ?? []).join("\n") || "simulation failed");

      setStatus({ step: "working", message: "Approve it in your wallet…" });
      const signature = await sendTransaction(tx, connection);
      setStatus({ step: "working", message: "Confirming…" });
      await waitForConfirmation(connection, signature, latest.lastValidBlockHeight);
      const got = fresh.expectedOut.toLocaleString("en", { maximumFractionDigits: side === "buy" ? 0 : 5 });
      setStatus({
        step: "done",
        signature,
        message: side === "buy" ? `Bought about ${got} ${symbol}.` : `Sold. About ${got} SOL went back to your wallet.`,
      });
      await readHolding();
    } catch (error) {
      setStatus({ step: "failed", message: friendlyError(error, cluster) });
    }
  }

  const unit = real ? "SOL" : "test SOL";
  return (
    <section className="pool-trade" aria-labelledby="pool-trade-title">
      <h3 id="pool-trade-title">Trade on the locked pool</h3>
      <p className="small">
        The pool&apos;s money can&apos;t be taken out, but anyone can still swap against it. Buying adds SOL to it; selling takes
        SOL back out in exchange for {symbol}.
      </p>

      <div className="sides" role="radiogroup" aria-label="Buy or sell">
        {(["buy", "sell"] as const).map((value) => (
          <label key={value}>
            <input type="radio" name="pool-side" value={value} checked={side === value} onChange={() => setSide(value)} />
            <span>{value === "buy" ? "Buy" : "Sell"}</span>
          </label>
        ))}
      </div>

      {side === "buy" ? (
        <fieldset>
          <legend>Amount</legend>
          <div className="amounts">
            {BUY_AMOUNTS.map((value) => (
              <label key={value}>
                <input type="radio" name="pool-amount" value={value} checked={amount === value} onChange={() => setAmount(value)} />
                <span>{value} {unit}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p>
          {!connected
            ? "Connect a wallet to see what you hold."
            : sellAmount
              ? `You hold ${Number(sellAmount).toLocaleString("en", { maximumFractionDigits: 0 })} ${symbol}. Selling sells all of it.`
              : `You hold no ${symbol} yet.`}
        </p>
      )}

      {quote && (
        <dl className="summary">
          <div><dt>You get about</dt><dd>{quote.expectedOut.toLocaleString("en", { maximumFractionDigits: side === "buy" ? 0 : 5 })} {side === "buy" ? symbol : unit}</dd></div>
          <div><dt>Pool fee</dt><dd>{quote.fee.toLocaleString("en", { maximumFractionDigits: 7 })} {unit}</dd></div>
          <div><dt>Price move</dt><dd>{quote.priceImpact.toFixed(1)}%</dd></div>
        </dl>
      )}
      {quote && quote.priceImpact > HIGH_IMPACT && (
        <p className="warn">This pool is small, so this trade moves the price by {quote.priceImpact.toFixed(0)}%. A smaller amount gets a better price.</p>
      )}

      {real && (
        <label className="agree">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I understand this is real SOL, {symbol} is a test token with no film behind it, and it may be worth nothing.</span>
        </label>
      )}

      <div className="pay-action">
        {connected ? (
          <button type="button" className="primary" disabled={working || !quote || !agreed || !text} onClick={() => void trade()}>
            {working ? "Please wait…" : side === "buy" ? `Buy with ${amount} ${unit}` : `Sell ${symbol}`}
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => openWallets(cluster)}>
            {connecting ? "Opening your wallet…" : "Connect a wallet"}
          </button>
        )}
      </div>

      <p className={`status ${status.step}`} role="status">
        {status.step !== "idle" && status.message}{" "}
        {status.step === "done" && <a href={explorer("tx", status.signature, cluster)} target="_blank" rel="noreferrer">See the receipt</a>}
      </p>
    </section>
  );
}
