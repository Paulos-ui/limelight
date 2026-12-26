"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CAMPAIGN, explorer, RESCUE } from "@/lib/campaign";
import type { Credit } from "@/lib/types";

const FILE = "Frankenstein_-_Edison_Mfg._Co.%2C_1910.webm";
const STREAM = `https://upload.wikimedia.org/wikipedia/commons/transcoded/9/9d/${FILE}/${FILE}`;
const POSTER = `https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/${FILE}/1280px-${FILE}.jpg`;
const PAGE = "https://commons.wikimedia.org/wiki/File:Frankenstein_-_Edison_Mfg._Co.,_1910.webm";

/** Plays the public domain film from Wikimedia Commons, then rolls the backers' names over the screen. */
export function ScreeningRoom() {
  const video = useRef<HTMLVideoElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const [rolling, setRolling] = useState(false);
  const [broken, setBroken] = useState(false);
  const [credits, setCredits] = useState<Credit[] | null>(null);
  const [unread, setUnread] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/premiere")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((body: { credits: Credit[] }) => active && setCredits(body.credits))
      .catch(() => active && setUnread(true));
    return () => {
      active = false;
    };
  }, []);

  function rollCredits() {
    video.current?.pause();
    setRolling(true);
    requestAnimationFrame(() => roll.current?.focus());
  }

  function watchAgain() {
    setRolling(false);
    if (!video.current) return;
    video.current.currentTime = 0;
    video.current.play().catch(() => undefined);
  }

  return (
    <div className="house">
      <div className="screen">
        <video
          ref={video}
          controls
          muted
          playsInline
          preload="none"
          poster={POSTER}
          aria-label={`${RESCUE.film}, a silent film from ${RESCUE.year}`}
          onEnded={rollCredits}
        >
          <source src={`${STREAM}.480p.vp9.webm`} type="video/webm" onError={() => setBroken(true)} />
        </video>
        {rolling && (
          <div className="roll" ref={roll} tabIndex={-1} role="region" aria-label="End credits">
            <div>
              <h2>{RESCUE.film}</h2>
              <p>{RESCUE.studio}, {RESCUE.year}</p>
              <p>Directed by<b>J. Searle Dawley</b></p>
              <p>With<b>Augustus Phillips</b><b>Charles Ogle</b><b>Mary Fuller</b></p>
              <p>Film restored by<b>Library of Congress</b></p>
              <p>
                Limelight sample rescue backed by
                {credits?.map((credit) => (
                  <a key={credit.signature} href={explorer("tx", credit.signature)} target="_blank" rel="noreferrer">{credit.name}</a>
                ))}
                {!credits && <b>{unread ? "Devnet is not answering, so the names can't be read" : "Reading the names"}</b>}
              </p>
              <p>Next to be saved<b>{CAMPAIGN.film}</b></p>
            </div>
          </div>
        )}
      </div>
      <div className="house-controls">
        {rolling ? (
          <>
            <Link className="primary" href="/app">Get your name in the next one</Link>
            <button type="button" className="quiet" onClick={watchAgain}>Watch the film again</button>
          </>
        ) : (
          <button type="button" className="quiet" onClick={rollCredits}>Skip to the end credits</button>
        )}
        {broken && <p role="alert">This browser can&apos;t play the film here. <a href={PAGE}>Watch it on Wikimedia Commons</a>.</p>}
        <p>Public domain copy, streamed from <a href={PAGE}>Wikimedia Commons</a>.</p>
      </div>
    </div>
  );
}
