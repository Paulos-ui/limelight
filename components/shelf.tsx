"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { type OpenFilm, REELS } from "@/lib/films";
import { currentFrame, frameDamage } from "@/lib/frames";
import { FundingBar } from "./funding-bar";
import { MovingFrame } from "./moving-frame";
import { StillFrame } from "./still-frame";
import { useCampaign } from "./use-campaign";

export function Shelf({ live }: { live: readonly string[] }) {
  return (
    <main id="main" className="shelf">
      <div className="shelf-head">
        <h1>Films you can help</h1>
        <p>Pick one, choose an amount and add your name to its credits. When a film is fully funded, it opens here for everyone to watch.</p>
      </div>
      <FilmRows live={live} />
    </main>
  );
}

/** The launches live on Solana mainnet. Each one plays with as much damage as it still has. */
export function FilmRows({ live }: { live: readonly string[] }) {
  return (
    <ul>
      {REELS.filter((reel) => live.includes(reel.slug)).map((reel, i) => <OpenRow key={reel.slug} film={reel} seed={90 + i * 8} />)}
    </ul>
  );
}

function OpenRow({ film, seed }: { film: OpenFilm; seed: number }) {
  const { data, problem } = useCampaign(film.slug);
  const progress = data?.progress ?? 0;
  const frame = currentFrame(progress) ?? film.stills.length - 1;
  const damage = frameDamage(progress)[frame] ?? 1;
  const href = `/app/film/${film.slug}`;
  const colours = { "--amber": film.tint.page, "--glow": film.tint.glow, "--rust": film.tint.deep } as CSSProperties;
  return (
    <li className="row" style={colours}>
      {film.clip ? (
        <MovingFrame clip={film.clip} tint={film.tint.frame} damage={damage} seed={seed + frame} />
      ) : (
        <div className="row-picture"><StillFrame still={film.stills[frame]!} damage={damage} tint={film.tint.frame} seed={seed + frame} /></div>
      )}
      <div>
        <h2><Link href={href}>{film.title}</Link></h2>
        <p>{film.experiment ? film.found : `${film.maker}, ${film.year}. ${film.found}`}</p>
        <FundingBar data={data} problem={problem} experiment={Boolean(film.experiment)} />
        <Link className="primary" href={href}>{film.experiment ? "See the experiment" : "Help save it"}</Link>
      </div>
    </li>
  );
}
