"use client";
import { type CSSProperties, useState } from "react";
import { explorer } from "@/lib/campaign";
import { cleanName } from "@/lib/credits";
import { findFilm } from "@/lib/films";
import { currentFrame, FRAME_COUNT, framesSaved } from "@/lib/frames";
import { BackForm } from "./back-form";
import { CreditRoll } from "./credit-roll";
import { FilmStrip } from "./film-strip";
import { ProgressLine } from "./progress-line";
import { useCampaign } from "./use-campaign";

/** The film is looked up here because its stills and colours are client data. */
export function CampaignApp({ slug }: { slug: string }) {
  const film = findFilm(slug)!;
  const { data, problem, refresh } = useCampaign(slug);
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<number | null>(null);
  const progress = data?.progress ?? 0;
  const shown = preview ?? progress;
  const next = currentFrame(progress);
  const real = data?.cluster === "mainnet";
  const colours = { "--amber": film.tint.page, "--glow": film.tint.glow, "--rust": film.tint.deep } as CSSProperties;

  return (
    <main id="main" className="app" style={colours}>
      <div className="app-head">
        <h1>{film.title}</h1>
        <div>
          <ProgressLine data={data} problem={problem} />
          {data && <a href={explorer("address", data.pool, data.cluster)} target="_blank" rel="noreferrer">See the pool on Solana</a>}
        </div>
      </div>
      <FilmStrip progress={shown} stills={film.stills} tint={film.tint.frame} />
      <div className="preview">
        <label htmlFor="preview">See the whole rescue, no wallet needed</label>
        <input
          id="preview"
          type="range"
          min={0}
          max={100}
          value={Math.round(shown * 100)}
          onChange={(e) => setPreview(Number(e.target.value) / 100)}
          aria-valuetext={`${framesSaved(shown)} of ${FRAME_COUNT} frames clean`}
        />
        {preview === null ? (
          <p>{film.experiment ? "Drag to fill the target and watch the numbers clear." : "Drag to fund the film and watch the damage clear."}</p>
        ) : (
          <p>
            <b>Preview only.</b> This is the film at {Math.round(shown * 100)}% of its target. The real one is at {Math.round(progress * 100)}%.{" "}
            <button type="button" className="quiet" onClick={() => setPreview(null)}>Back to the live film</button>
          </p>
        )}
      </div>
      <section className="can">
        <div>
          <h2>{film.experiment ? "Run the test" : "Sign the can"}</h2>
          {film.experiment ? (
            <p>
              This is an experiment, not a film. It pays for no restoration.{" "}
              {real ? "It uses real SOL, and you could lose all of it." : "It uses free test SOL."}
            </p>
          ) : (
            <p>This is a sample campaign on Solana&apos;s test network. It uses free test SOL, never real money.</p>
          )}
          <BackForm symbol={film.tokenSymbol} amounts={film.amounts} experiment={Boolean(film.experiment)} data={data} name={name} onName={setName} onTraded={refresh} />
        </div>
        <div className="lid" aria-hidden="true">
          <div className="label">
            <span>{next === null ? "All frames saved" : `Reel 1, frame ${next + 1}`}</span>
            <b>{cleanName(name) || "Your name"}</b>
            <span>{film.title}, {film.year}</span>
          </div>
        </div>
      </section>
      <section className="film-story">
        <h2>{film.maker}, {film.year}</h2>
        <div>
          {film.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p><a href={film.history}>{film.experiment ? "What a film leader is" : "Read its history"}</a></p>
        </div>
      </section>
      <CreditRoll data={data} heading={film.experiment ? "Tested by" : undefined} />
    </main>
  );
}
