"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { RESCUE } from "@/lib/campaign";
import { EXPERIMENT, FILMS, type OpenFilm } from "@/lib/films";
import { currentFrame, frameDamage } from "@/lib/frames";
import { ProgressLine } from "./progress-line";
import { StillFrame } from "./still-frame";
import { useCampaign } from "./use-campaign";

/** Every film on Limelight. Each one shows the frame its next gift goes toward. */
export function Shelf() {
  return (
    <main id="main" className="shelf">
      <h1>Pick a film to save</h1>
      <ul>
        {FILMS.map((film, i) => <OpenRow key={film.slug} film={film} seed={31 + i * 8} />)}
        <li className="row saved">
          <Link href="/app/premiere" className="row-picture" tabIndex={-1} aria-hidden="true">
            <img src="/film/8.jpg" alt="" width={576} height={432} />
          </Link>
          <div>
            <h2><Link href="/app/premiere">{RESCUE.film}</Link></h2>
            <p>{RESCUE.studio}, {RESCUE.year}. Believed lost for years, until a Wisconsin collector turned out to have a print.</p>
            <p className="count">All 8 frames saved. The house is open.</p>
            <Link className="primary" href="/app/premiere">Watch the film</Link>
          </div>
        </li>
        <OpenRow film={EXPERIMENT} seed={90} />
      </ul>
    </main>
  );
}

function OpenRow({ film, seed }: { film: OpenFilm; seed: number }) {
  const { data, problem } = useCampaign(film.slug);
  // The experiment only joins the shelf once it is really launched.
  if (film.experiment && !data) return null;
  const progress = data?.progress ?? 0;
  const frame = currentFrame(progress) ?? film.stills.length - 1;
  const href = `/app/film/${film.slug}`;
  const colours = { "--amber": film.tint.page, "--glow": film.tint.glow, "--rust": film.tint.deep } as CSSProperties;
  return (
    <li className="row" style={colours}>
      <Link href={href} className="row-picture" tabIndex={-1} aria-hidden="true">
        <StillFrame still={film.stills[frame]!} damage={frameDamage(progress)[frame] ?? 1} tint={film.tint.frame} seed={seed + frame} />
      </Link>
      <div>
        <h2><Link href={href}>{film.title}</Link></h2>
        <p>{film.experiment ? film.found : `${film.maker}, ${film.year}. ${film.found}`}</p>
        <ProgressLine data={data} problem={problem} />
        <Link className="primary" href={href}>{film.experiment ? "See the experiment" : "Help save it"}</Link>
      </div>
    </li>
  );
}
