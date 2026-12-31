"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Card, Row } from "@/lib/catalogue";
import { EXPERIMENT } from "@/lib/films";
import { useCampaign } from "./use-campaign";

/** The inside of Limelight: one film across the screen, then rows to browse. */
export function ScreeningHome({ rows }: { rows: Row[] }) {
  return (
    <main id="main" className="room">
      <Feature />
      {rows.map((row) => <Shelf key={row.title} row={row} />)}
    </main>
  );
}

const FEATURED = EXPERIMENT;

function Feature() {
  const film = FEATURED;
  const video = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.current?.pause();
      setStill(true);
    }
  }, []);

  function toggle() {
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => undefined);
    else element.pause();
    setStill(element.paused);
  }

  return (
    <section className="feature" aria-labelledby="feature-title">
      {!film.clip && <img className="feature-film" src={film.stills[film.stills.length - 1]!.src} alt={film.stills[film.stills.length - 1]!.alt} />}
      {film.clip && (
        <video ref={video} className="feature-film" src={film.clip.src} poster={film.clip.poster} muted loop playsInline autoPlay aria-label={film.clip.alt} />
      )}
      <div className="feature-text">
        <p className="feature-kicker">Live on Solana mainnet</p>
        <h1 id="feature-title">{film.title}</h1>
        <p className="feature-meta">{film.year}, {film.maker}</p>
        <p>{film.found}</p>
        <Progress slug={film.slug} />
        <div className="feature-actions">
          <Link className="primary" href={`/app/film/${film.slug}`}>Open it</Link>
          <Link className="secondary" href="/app/watch/nosferatu">Watch an old film</Link>
        </div>
      </div>
      {film.clip && (
        <button type="button" className="feature-pause" onClick={toggle} aria-pressed={still}>
          {still ? "Play the scene" : "Pause the scene"}
        </button>
      )}
    </section>
  );
}

function Shelf({ row }: { row: Row }) {
  const track = useRef<HTMLUListElement>(null);
  const id = `row-${row.title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => setEnds({
      start: element.scrollLeft < 8,
      end: element.scrollLeft + element.clientWidth > element.scrollWidth - 8,
    });
    measure();
    element.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      element.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  function move(direction: 1 | -1) {
    const element = track.current;
    if (!element) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: smooth ? "smooth" : "auto" });
  }

  return (
    <section className="shelf-row" aria-labelledby={id}>
      <div className="shelf-row-head">
        <h2 id={id}>{row.title}</h2>
        {row.note && <p>{row.note}</p>}
        <div className="shelf-arrows">
          <button type="button" onClick={() => move(-1)} disabled={ends.start} aria-label={`Earlier in ${row.title}`}>‹</button>
          <button type="button" onClick={() => move(1)} disabled={ends.end} aria-label={`Later in ${row.title}`}>›</button>
        </div>
      </div>
      <ul ref={track} className="shelf-track">
        {row.cards.map((card) => <Poster key={card.key} card={card} />)}
      </ul>
    </section>
  );
}

/** Plays its preview while pointed at or focused, and stays a still otherwise. */
function Poster({ card }: { card: Card }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  function start() {
    const element = video.current;
    if (!element || !card.clip.src || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!element.src) element.src = card.clip.src;
    element.play().then(() => setPlaying(true)).catch(() => undefined);
  }

  function stop() {
    video.current?.pause();
    setPlaying(false);
  }

  return (
    <li className={card.saving ? "poster saving" : "poster"}>
      <Link href={card.href} onPointerEnter={start} onPointerLeave={stop} onFocus={start} onBlur={stop}>
        <span className="poster-frame">
          <img src={card.clip.poster} alt="" loading="lazy" width={640} height={480} />
          <video ref={video} muted loop playsInline preload="none" aria-hidden="true" data-on={playing || undefined} />
          <span className="poster-label">{card.label}</span>
          {card.saving && <PosterProgress slug={card.saving.slug} />}
        </span>
        <span className="poster-title">{card.title}</span>
        <span className="poster-meta">{card.year}, {card.maker}</span>
        <span className="poster-line">{card.line}</span>
      </Link>
    </li>
  );
}

function PosterProgress({ slug }: { slug: string }) {
  const { data } = useCampaign(slug);
  if (!data) return null;
  const percent = Math.floor(data.progress * 100);
  return (
    <span className="poster-progress" aria-label={`${percent}% funded`}>
      <span style={{ width: `${Math.max(percent, 2)}%` }} />
    </span>
  );
}

function Progress({ slug }: { slug: string }) {
  const { data, problem } = useCampaign(slug);
  if (!data) return <p className="feature-progress" role="status">{problem ? "The latest total can't be loaded right now." : "Loading the latest total…"}</p>;
  const percent = Math.floor(data.progress * 100);
  return (
    <div className="feature-progress">
      <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Funded">
        <span style={{ width: `${percent}%` }} />
      </div>
      <p>{percent}% funded, {Number(data.raisedSol.toFixed(3))} of {data.targetSol} {data.cluster === "mainnet" ? "SOL" : "test SOL"}</p>
    </div>
  );
}
