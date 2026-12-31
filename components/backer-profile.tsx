"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { explorer } from "@/lib/campaign";
import { framesWorth, shortAddress } from "@/lib/format";
import { FRAME_COUNT } from "@/lib/frames";
import { titleCard } from "@/lib/title-card";
import type { BackedFilm, Backer } from "@/lib/types";

const number = (value: number, digits: number) => value.toLocaleString("en", { maximumFractionDigits: digits });

/** "A", "A and B", or "A, B and C". */
function joinTitles(films: BackedFilm[]): string {
  const titles = films.map((film) => film.title);
  return titles.length < 2 ? (titles[0] ?? "") : `${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}`;
}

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
  const titles = joinTitles(backer?.films ?? []);
  const page = () => `${location.origin}/app/backer/${address}`;

  async function savePicture() {
    const blob = await titleCard(name, titles).catch(() => null);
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
    const text = `I helped save ${titles} on Limelight.${backer?.name ? " My name is in the credits." : ""}`;
    window.open(`https://x.com/intent/post?${new URLSearchParams({ text, url: page() })}`, "_blank", "noopener");
  }

  if (!backer) {
    return (
      <main id="main" className="profile">
        <h1>{own ? "Your profile" : "A backer"}</h1>
        {failed ? (
          <>
            <p className="lead" role="alert">This profile can&apos;t be loaded right now.</p>
            <button type="button" className="primary" onClick={() => void load()}>Try again</button>
          </>
        ) : (
          <p className="lead" role="status">Loading this profile…</p>
        )}
      </main>
    );
  }

  if (backer.films.length === 0) {
    return (
      <main id="main" className="profile">
        <h1>{own ? "Your profile" : shortAddress(address)}</h1>
        <p className="lead">
          {own ? "You haven't helped a film yet. Give once and your title card appears here." : "This supporter hasn't helped a film yet."}
        </p>
        <Link className="primary" href="/app">Save a frame</Link>
      </main>
    );
  }

  return (
    <main id="main" className="profile">
      <section className="title-card">
        <p>{titles}</p>
        <p>Restored with the help of</p>
        <h1>{name}</h1>
        <p>Early launches. No film restoration has been paid for yet</p>
      </section>
      <div className="share">
        {own && <button type="button" className="primary" onClick={shareOnX}>Share on X</button>}
        <button type="button" className="quiet" onClick={() => void savePicture()}>Save as a picture</button>
        <button type="button" className="quiet" onClick={() => void copyLink()}>Copy profile link</button>
        <span role="status">{note}</span>
      </div>
      {backer.films.map((film) => <FilmGifts key={film.title} film={film} />)}
      <p className="wallet-line">Public record: <a href={explorer("address", address)} target="_blank" rel="noreferrer">{address}</a></p>
    </main>
  );
}

function FilmGifts({ film }: { film: BackedFilm }) {
  return (
    <section className="film-gifts">
      <h2>{film.title}, {film.year}</h2>
      <dl className="totals">
        <div><dt>Frames paid for</dt><dd>{number(framesWorth(film.netSol, film.targetSol, FRAME_COUNT), 1)}</dd></div>
        <div><dt>{film.cluster === "mainnet" ? "SOL paid" : "Test SOL paid"}</dt><dd>{number(Math.max(0, film.netSol), 3)}</dd></div>
        <div><dt>Supporter tokens</dt><dd>{number(film.tokens, 0)}</dd></div>
      </dl>
      <ul className="gifts">
        {film.trades.map((trade) => (
          <li key={trade.signature}>
            <span>{trade.sol > 0 ? "Paid" : "Sold back for"} {number(Math.abs(trade.sol), 5)} SOL</span>
            <span>{trade.name ? `Signed ${trade.name}` : `${number(Math.abs(trade.tokens), 0)} tokens`}</span>
            <a href={explorer("tx", trade.signature, film.cluster)} target="_blank" rel="noreferrer">
              {trade.time ? new Date(trade.time * 1000).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" }) : "See the receipt"}
            </a>
          </li>
        ))}
      </ul>
      {film.more && <p>Only the latest payments are listed and counted here.</p>}
    </section>
  );
}
