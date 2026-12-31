"use client";
import { type CSSProperties, useState } from "react";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { findFilm } from "@/lib/films";
import { currentFrame, FRAME_COUNT, frameDamage, framesSaved } from "@/lib/frames";
import { CreditRoll } from "./credit-roll";
import { type Finished, FinishedBox } from "./finished-box";
import { FilmStrip } from "./film-strip";
import { MovingFrame } from "./moving-frame";
import { PayBar } from "./pay-bar";
import { PayBox } from "./pay-box";
import { StillFrame } from "./still-frame";
import { useCampaign } from "./use-campaign";

/** The film is looked up here because its stills and colours are client data. */
export function CampaignApp({ slug, finished, launchedAt }: { slug: string; finished?: Finished | null; launchedAt?: string }) {
  const film = findFilm(slug)!;
  const { data, problem, refresh } = useCampaign(slug);
  const [name, setName] = useState("");
  const [preview, setPreview] = useState<number | null>(null);
  const progress = data?.progress ?? 0;
  const shown = preview ?? progress;
  const next = currentFrame(progress) ?? FRAME_COUNT - 1;
  const damage = frameDamage(progress)[next] ?? 0;
  const colours = { "--amber": film.tint.page, "--glow": film.tint.glow, "--rust": film.tint.deep } as CSSProperties;

  return (
    <main id="main" className="app" style={colours}>
      <div className="film-top">
        <div>
          <h1>{film.title}</h1>
          <p className="lead">{film.experiment ? "" : `${film.maker}, ${film.year}. `}{film.found}</p>
          {film.clip ? (
            <MovingFrame clip={film.clip} tint={film.tint.frame} damage={damage} seed={31 + next} />
          ) : (
            <StillFrame still={film.stills[next]!} damage={damage} tint={film.tint.frame} seed={31 + next} />
          )}
          <p className="caption">
            {film.experiment ? "The countdown clears as the target fills." : "The marks show how much of the film still needs paying for. They clear as people help."}
          </p>
        </div>
        {finished ? (
          <FinishedBox finished={finished} data={data} problem={problem} experiment={Boolean(film.experiment)} symbol={film.tokenSymbol} />
        ) : (
          <PayBox symbol={film.tokenSymbol} title={film.title} amounts={film.amounts} experiment={Boolean(film.experiment)} data={data} problem={problem} name={name} onName={setName} onTraded={refresh} launchFee={film.launchFee} launchedAt={launchedAt} />
        )}
      </div>

      <section className="film-story">
        <h2>{film.experiment ? "What this is" : "The story"}</h2>
        <div>
          {film.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p><a href={film.history}>{film.experiment ? "What a film leader is" : "Read its history"}</a></p>
        </div>
      </section>

      <section className="whole">
        <h2>See it come back</h2>
        <FilmStrip progress={shown} stills={film.stills} tint={film.tint.frame} />
        <div className="preview">
          <label htmlFor="preview">Drag to see the film fully funded</label>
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
            <p>This is where it stands today. No payment is needed to look.</p>
          ) : (
            <p>
              <b>Preview only.</b> This is the film at {Math.round(shown * 100)}%. The real total is {Math.floor(progress * 100)}%.{" "}
              <button type="button" className="quiet" onClick={() => setPreview(null)}>Back to today</button>
            </p>
          )}
        </div>
      </section>

      <CreditRoll data={data} heading={film.experiment ? "Tested by" : undefined} closed={Boolean(finished)} closingNote={film.closingNote} />

      <section className="records">
        <h2>Check it yourself</h2>
        <div>
          <p>
            Every payment is on a public record that nobody can edit, including me.{" "}
            {data && <a href={explorer("address", data.pool, data.cluster)} target="_blank" rel="noreferrer">Open the public record</a>}
          </p>
          <details>
            <summary>Technical details</summary>
            <p>
              Payments are in SOL on Solana{data ? ` ${data.cluster}` : ""}. The film&apos;s token ({film.tokenSymbol}) is sold through a
              Meteora Dynamic Bonding Curve, so its price rises as the target fills and falls if people sell.{" "}
              {film.experiment
                ? "Nothing is paid out at the target. What remains after Meteora's fees moves to a DAMM v2 pool and is permanently locked."
                : `At the target, the migration fee pays ${CAMPAIGN.restorationPercent}% to the restoration wallet. The rest moves to a DAMM v2 pool and is permanently locked.`}
            </p>
            {data && <p>Target {data.targetSol} SOL, {data.raisedSol.toFixed(3)} SOL held now. Token address: <span className="address">{data.mint}</span></p>}
          </details>
        </div>
      </section>
      {!finished && !data?.complete && <PayBar title={film.title} percent={data ? Math.floor(progress * 100) : null} />}
    </main>
  );
}
