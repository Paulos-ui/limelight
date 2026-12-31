"use client";
import Link from "next/link";
import { CAMPAIGN } from "@/lib/campaign";
import { ARCHIVE } from "@/lib/catalogue";
import { CLIPS } from "@/lib/clips";
import { MovingFrame } from "./moving-frame";
import { RestoreFrame } from "./restore-frame";
import { FilmRows } from "./shelf";

const STEPS = [
  { title: "Pick a film", text: "Each film has its own page, with its story, its target and how much people have paid so far.", clip: CLIPS.gatesSmile, tint: "#a9d3e4" },
  { title: "Pay what you like", text: "Choose an amount and add your name. The damage on the film clears as the total grows.", clip: CLIPS.evidenceStreet, tint: "#ffc665" },
  { title: "Watch it come back", text: "When the target is met, the film opens for everyone, with its supporters in the end credits.", clip: CLIPS.frankenstein, tint: "#ffe2a8" },
];

const QUESTIONS = (realMoney: boolean) => [
  [
    "Is this real money?",
    realMoney
      ? "Yes. Payments are real SOL on Solana mainnet, and every one is on the public record. The first launch, The Test Reel, filled its 0.1 SOL target and its pool is locked for good."
      : "Payments go through Meteora on Solana. Check the film's page for which network it uses before you pay.",
  ],
  ["How do I pay?", "From a Solana wallet, an app such as Phantom or Solflare that holds your money. It shows the amount first, and nothing leaves it until you approve."],
  ["Do I need an account?", "No. There is no sign-up, email or password. Your wallet is only needed when you pay or want to see your own profile."],
  ["What do I get?", "Your name in the credits, a title card you can share, and some supporter tokens. The tokens are a thank-you. They are not a share in the film or an investment, and they may be worth nothing."],
  ["Can I get my money back?", "There is no automatic refund. Until a film reaches its target you can sell your supporter tokens back, but you may get less than you paid."],
  ["Who holds the money?", `Meteora, an exchange on Solana, holds it until the target is met. Then ${CAMPAIGN.restorationPercent}% goes to the restoration wallet and the rest stays locked for trading. The Test Reel pays no restoration wallet: everything it raised is locked in its pool.`],
  ["Can my name be removed?", "No. It is part of the public payment record, so please use a nickname if you prefer."],
  ["Is a film being restored yet?", "Not yet. A restoration campaign needs a film archive to partner with it, and none has yet. The Test Reel came first to prove the launch works on mainnet with real SOL."],
];

export function Landing({ live, realMoney }: { live: readonly string[]; realMoney: boolean }) {
  return (
    <main id="main">
      <section className="hero">
        <div>
          <h1>Save a film, one frame at a time</h1>
          <p>Old films are rotting in their cans. Help pay to restore one, watch it come back to life, and see your name in its credits.</p>
          <div className="hero-actions">
            <Link className="primary" href="/app">Choose a film</Link>
            <Link className="secondary" href={`/app/watch/${ARCHIVE[0]!.slug}`}>Watch an old film</Link>
          </div>
        </div>
        <div>
          <RestoreFrame />
          <p className="caption">Move the light across the film to restore it.</p>
        </div>
      </section>

      <section className="steps" id="how">
        <h2>How it works</h2>
        <ol>
          {STEPS.map((step) => (
            <li key={step.title}>
              <MovingFrame clip={step.clip} tint={step.tint} />
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="loss">
        <h2>Three in four silent films are already gone</h2>
        <div>
          <p>
            They were shot on a material that shrinks, turns sticky and falls to dust.{" "}
            <a href="https://en.wikipedia.org/wiki/Lost_film">About 75% of silent-era films are lost</a>, and restoring one
            that survived costs money.
          </p>
          <p>The people who care rarely get a way to help, or any record that they did. That is what Limelight is for.</p>
        </div>
      </section>

      <section id="films" className="home-films">
        <h2>Live on Solana mainnet</h2>
        <FilmRows live={live} />
      </section>

      <section className="money" id="money">
        <h2>Where your money goes</h2>
        <div className="split" role="img" aria-label={`${CAMPAIGN.restorationPercent} percent to the restoration, ${100 - CAMPAIGN.restorationPercent} percent stays locked`}>
          <span style={{ flexGrow: CAMPAIGN.restorationPercent }}>{CAMPAIGN.restorationPercent}% pays for the restoration</span>
          <span style={{ flexGrow: 100 - CAMPAIGN.restorationPercent }}>The rest stays locked</span>
        </div>
        <dl className="stages">
          <div><dt>Before the target</dt><dd>The money is held by Meteora, an exchange on Solana. I can&apos;t take it out.</dd></div>
          <div><dt>When the target is met</dt><dd>{CAMPAIGN.restorationPercent}% is released to pay for the restoration, and the film opens to watch.</dd></div>
          <div><dt>Afterwards</dt><dd>What is left is locked for good, so supporters can still trade their tokens. Each trade has a {CAMPAIGN.tradingFeeBps / 100}% fee.</dd></div>
        </dl>
        <p>Every payment is on a public record that nobody can edit. <Link href="/about">Read the details and the limits</Link></p>
      </section>

      <section className="questions" id="questions">
        <h2>Questions</h2>
        <div>
          {QUESTIONS(realMoney).map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>

      <section className="closing">
        <h2>The next frame is waiting for you</h2>
        <Link className="primary" href="/app">Choose a film</Link>
      </section>
    </main>
  );
}
