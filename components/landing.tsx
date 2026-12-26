"use client";
import Link from "next/link";
import { CAMPAIGN, explorer, RESCUE } from "@/lib/campaign";
import { STILLS } from "@/lib/stills";
import { CreditRoll } from "./credit-roll";
import { FilmStrip } from "./film-strip";
import { ProgressLine } from "./progress-line";
import { RestoreFrame } from "./restore-frame";
import { useCampaign } from "./use-campaign";

const QUESTIONS = [
  ["Do I need to sign in?", "No. There are no accounts, emails or passwords. You can look at everything without a wallet. You only connect one, such as Phantom or Solflare, when you want to give or see your own profile."],
  ["Is this real money?", "No. This version runs on devnet, Solana's test network. The SOL it uses is free and has no value."],
  ["Why is it priced in SOL if it runs on Meteora?", "Meteora is the exchange and SOL is the money. Limelight's token is sold through a Meteora pool, and people pay that pool in SOL because it is what most Solana wallets already hold."],
  ["What do I get for giving?", `Some ${CAMPAIGN.tokenSymbol} tokens, and your name in the credits if you want it there. The token is not a share in the film and may end up worth less than you paid.`],
  ["Can I change my mind?", "Until the target is reached you can sell your tokens back to the pool. The price moves as people buy and sell, so you may get less than you paid. There is no automatic refund."],
  ["What happens when the target is reached?", `The sale closes. Meteora's migration then sends ${CAMPAIGN.restorationPercent}% to the restoration wallet and moves the remaining liquidity to a permanent pool. On devnet I have to start that step by hand.`],
  ["Can my name be removed?", "No. It is written on Solana in the same transaction as your purchase, so it is public and permanent. A nickname is fine."],
  ["Is this film really being restored?", "No. This film is already safe in the US National Film Registry, so it is the example here. A real campaign needs an archive to partner with it first."],
] as const;

export function Landing() {
  const { data, problem } = useCampaign();
  return (
    <main id="main">
      <div className="masthead"><img src="/brand/wordmark-black.svg" alt="Limelight" /></div>
      <FilmStrip progress={data?.progress ?? 0} />

      <section className="intro">
        <h1>Save a film, one frame at a time</h1>
        <div>
          <p>
            Old films rot in their cans. Chip in to restore one, watch its frames come clean, and get your name in the
            credits.
          </p>
          <Link className="primary" href="/app">Open the app</Link>
          <ProgressLine data={data} problem={problem} />
        </div>
      </section>

      <section className="rot">
        <div>
          <h2>Three in four silent films are already gone</h2>
          <p>
            Silent films were shot on nitrate stock. It shrinks, turns sticky and falls to dust, and it burns easily.{" "}
            <a href="https://en.wikipedia.org/wiki/Lost_film">About 75% of silent-era films are lost</a>.
          </p>
          <p>
            Restoring one that survived costs money. The people who care rarely get a way to help, or any record that
            they did.
          </p>
          <p className="try">Move the light across the frame.</p>
        </div>
        <RestoreFrame />
      </section>

      <section className="how" id="how">
        <h2>How you save a frame</h2>
        <ol>
          <li>
            <span className="leader" aria-hidden="true">1</span>
            <h3>Choose an amount</h3>
            <p>Give 0.05, 0.125 or 0.25 test SOL. You see the transaction in your own wallet, and nothing moves until you approve it.</p>
          </li>
          <li>
            <span className="leader" aria-hidden="true">2</span>
            <h3>A frame comes clean</h3>
            <p>The film has eight frames. Each one clears as the pool fills. The strip follows the pool&apos;s real balance on Solana, which anyone can check.</p>
          </li>
          <li>
            <span className="leader" aria-hidden="true">3</span>
            <h3>Your name joins the credits</h3>
            <p>It is written in the same transaction as your gift. Limelight only shows names whose wallets really received tokens.</p>
          </li>
        </ol>
        <Link className="primary" href="/app">Save the next frame</Link>
      </section>

      <section className="finished">
        <img src="/film/8.jpg" alt="An audience watches a film on a cinema screen." width={576} height={432} loading="lazy" />
        <div>
          <h2>Every rescue ends with a premiere</h2>
          <p>
            When a film reaches its target, the restoration is paid and the film opens for everyone to watch, with its
            backers in the end credits. See one that made it: {RESCUE.film}, from {RESCUE.year}.
          </p>
          <Link className="primary" href="/app/premiere">Go to the premiere</Link>
        </div>
      </section>

      <section className="story" id="film">
        <div className="story-head">
          <h2>The film they found on the floor</h2>
          <p>
            The {CAMPAIGN.studio} made <cite>{CAMPAIGN.film}</cite> in {CAMPAIGN.year}. Its only known copy turned up in
            1999, on the floor of a projection booth in Superior, Montana. It is a story about a film proving the truth,
            which is why I picked it.
          </p>
        </div>
        <ol className="board">
          {STILLS.map((still) => (
            <li key={still.src}>
              <img src={still.src} alt="" width={576} height={432} loading="lazy" />
              <p>{still.alt}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="money" id="money">
        <h2>Where the money goes</h2>
        <div className="split" role="img" aria-label={`${CAMPAIGN.restorationPercent} percent to the restoration, ${100 - CAMPAIGN.restorationPercent} percent to a trading pool`}>
          <span style={{ flexGrow: CAMPAIGN.restorationPercent }}>{CAMPAIGN.restorationPercent}% restoration</span>
          <span style={{ flexGrow: 100 - CAMPAIGN.restorationPercent }}>{100 - CAMPAIGN.restorationPercent}% trading pool</span>
        </div>
        <dl className="stages">
          <div>
            <dt>While the film needs help</dt>
            <dd>Gifts go into a Meteora Dynamic Bonding Curve. The price rises as more people buy, and each trade carries a {CAMPAIGN.tradingFeeBps / 100}% fee.</dd>
          </div>
          <div>
            <dt>When it reaches {CAMPAIGN.targetSol} SOL</dt>
            <dd>The curve closes. Meteora&apos;s migration fee pays {CAMPAIGN.restorationPercent}% of the raise to the restoration wallet.</dd>
          </div>
          <div>
            <dt>Afterwards</dt>
            <dd>Most of the rest becomes liquidity in a Meteora DAMM v2 pool. It is locked for good, so people can keep trading and nobody can pull it out.</dd>
          </div>
        </dl>
        <p>
          <Link href="/about">Limits of this version</Link>
          {data && <a href={explorer("address", data.pool)} target="_blank" rel="noreferrer">See the pool on Solana</a>}
        </p>
      </section>

      <CreditRoll data={data} />

      <section className="questions" id="questions">
        <h2>Questions</h2>
        <div>
          {QUESTIONS.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="closing">
        <h2>The next frame is waiting for you</h2>
        <Link className="primary" href="/app">Open the app</Link>
      </section>
    </main>
  );
}
