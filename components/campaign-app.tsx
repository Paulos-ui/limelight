"use client";
import { useState } from "react";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { cleanName } from "@/lib/credits";
import { currentFrame } from "@/lib/frames";
import { BackForm } from "./back-form";
import { CreditRoll } from "./credit-roll";
import { FilmStrip } from "./film-strip";
import { ProgressLine } from "./progress-line";
import { useCampaign } from "./use-campaign";

export function CampaignApp() {
  const { data, problem, refresh } = useCampaign();
  const [name, setName] = useState("");
  const progress = data?.progress ?? 0;
  const next = currentFrame(progress);

  return (
    <main id="main" className="app">
      <div className="app-head">
        <h1>{CAMPAIGN.film}</h1>
        <div>
          <ProgressLine data={data} problem={problem} />
          {data && <a href={explorer("address", data.pool)} target="_blank" rel="noreferrer">See the pool on Solana</a>}
        </div>
      </div>
      <FilmStrip progress={progress} />
      <section className="can">
        <div>
          <h2>Sign the can</h2>
          <p>This is a sample campaign on Solana&apos;s test network. It uses free test SOL, never real money.</p>
          <BackForm data={data} name={name} onName={setName} onTraded={refresh} />
        </div>
        <div className="lid" aria-hidden="true">
          <div className="label">
            <span>{next === null ? "All frames saved" : `Reel 1, frame ${next + 1}`}</span>
            <b>{cleanName(name) || "Your name"}</b>
            <span>{CAMPAIGN.film}, {CAMPAIGN.year}</span>
          </div>
        </div>
      </section>
      <CreditRoll data={data} />
    </main>
  );
}
