"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { framesWorth, shortAddress } from "@/lib/format";
import { FRAME_COUNT } from "@/lib/frames";
import { titleCard } from "@/lib/title-card";
import type { Backer } from "@/lib/types";

const number = (value: number, digits: number) => value.toLocaleString("en", { maximumFractionDigits: digits });

export function BackerProfile({ address, own = false }: { address: string; own?: boolean }) {
  const [backer, setBacker] = useState<Backer | null>(null);
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch(`/api/backer/${address}`, { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      setBacker((await response.json()) as Backer);
    } catch {
      setFailed(true);
    }
  }, [address]);

  useEffect(() => {
    setBacker(null);
    void load();
  }, [load]);

  const name = backer?.name ?? shortAddress(address);
  const page = () => `${location.origin}/app/backer/${address}`;

  async function savePicture() {
    const blob = await titleCard(name).catch(() => null);
    if (!blob) return setNote("The picture could not be made in this browser.");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "limelight-credit.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    setNote("Picture saved.");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(page());
      setNote("Link copied.");
    } catch {
      setNote(page());
    }
  }

  function shareOnX() {
    const text = `I helped save a frame of ${CAMPAIGN.film} (${CAMPAIGN.year}) on Limelight, and my name is in the credits.`;
    window.open(`https://x.com/intent/post?${new URLSearchParams({ text, url: page() })}`, "_blank", "noopener");
  }

  if (!backer) {
    return (
      <main id="main" className="profile">
        <h1>{own ? "Your profile" : "A backer"}</h1>
        {failed ? (
          <>
            <p className="lead" role="alert">Devnet is not answering right now.</p>
            <button type="button" className="primary" onClick={() => void load()}>Try again</button>
          </>
        ) : (
          <p className="lead" role="status">Reading this wallet&apos;s gifts from Solana…</p>
        )}
      </main>
    );
  }

  if (backer.trades.length === 0) {
    return (
      <main id="main" className="profile">
        <h1>{own ? "Your profile" : shortAddress(address)}</h1>
        <p className="lead">
          {own ? "You haven't helped a film yet. Give once and your title card appears here." : "This wallet hasn't helped a film yet."}
        </p>
        <Link className="primary" href="/app">Save a frame</Link>
      </main>
    );
  }

  const frames = framesWorth(backer.netSol, backer.targetSol, FRAME_COUNT);
  return (
    <main id="main" className="profile">
      <section className="title-card">
        <p>{CAMPAIGN.film}</p>
        <p>Restored with the help of</p>
        <h1>{name}</h1>
      </section>
      <div className="share">
        {own && <button type="button" className="primary" onClick={shareOnX}>Share on X</button>}
        <button type="button" className="quiet" onClick={() => void savePicture()}>Save as a picture</button>
        <button type="button" className="quiet" onClick={() => void copyLink()}>Copy profile link</button>
        <span role="status">{note}</span>
      </div>

      <dl className="totals">
        <div><dt>Frames paid for</dt><dd>{number(frames, 1)}</dd></div>
        <div><dt>Devnet SOL in the film</dt><dd>{number(Math.max(0, backer.netSol), 3)}</dd></div>
        <div><dt>{CAMPAIGN.tokenSymbol} held</dt><dd>{number(backer.tokens, 0)}</dd></div>
      </dl>

      <h2>{own ? "Your gifts" : "Gifts"}</h2>
      <ul className="gifts">
        {backer.trades.map((trade) => (
          <li key={trade.signature}>
            <span>{trade.sol > 0 ? "Gave" : "Sold back for"} {number(Math.abs(trade.sol), 5)} SOL</span>
            <span>{trade.name ? `Signed ${trade.name}` : `${number(Math.abs(trade.tokens), 0)} ${CAMPAIGN.tokenSymbol}`}</span>
            <a href={explorer("tx", trade.signature)} target="_blank" rel="noreferrer">
              {trade.time ? new Date(trade.time * 1000).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" }) : "See it on Solana"}
            </a>
          </li>
        ))}
      </ul>
      {backer.more && <p>Only the latest gifts are listed and counted here.</p>}
      <p className="wallet-line">Wallet: <a href={explorer("address", address)} target="_blank" rel="noreferrer">{address}</a></p>
    </main>
  );
}
