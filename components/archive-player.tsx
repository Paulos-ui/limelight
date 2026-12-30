"use client";
import { useState } from "react";
import { type ArchiveFilm, commonsPage, streamUrl } from "@/lib/catalogue";

/** The whole film, streamed from Wikimedia Commons. If this browser can't play it, it says where it can. */
export function ArchivePlayer({ film }: { film: ArchiveFilm }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="player">
      {broken ? (
        <div className="player-broken" role="status">
          <img src={film.preview.poster} alt="" width={640} height={480} />
          <p>
            This browser can&apos;t play the film here.{" "}
            <a href={commonsPage(film)} target="_blank" rel="noreferrer">Watch it on Wikimedia Commons</a>.
          </p>
        </div>
      ) : (
        <video controls playsInline preload="metadata" poster={film.preview.poster} aria-label={`${film.title}, ${film.year}`}>
          <source src={streamUrl(film)} type="video/webm" onError={() => setBroken(true)} />
        </video>
      )}
    </div>
  );
}
