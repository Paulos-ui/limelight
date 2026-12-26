import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScreeningRoom } from "@/components/screening-room";
import { CAMPAIGN, explorer, RESCUE } from "@/lib/campaign";
import { readRescue } from "@/lib/launch";

export const metadata: Metadata = {
  title: "The premiere",
  description: "Watch Frankenstein (1910), the first film on Limelight to reach its target.",
};

const sol = (value: number) => `${Number(value.toFixed(3))} SOL`;

export default function Page() {
  const rescue = readRescue();
  if (!rescue) notFound();
  const steps = [
    { title: "The target is met", figure: sol(rescue.raisedSol), text: "The curve closed and nobody could buy more.", tx: rescue.fundedSignature },
    { title: "The restoration is paid", figure: sol(rescue.paidSol), text: `Meteora's migration fee released ${CAMPAIGN.restorationPercent}% to the restoration wallet.`, tx: rescue.payoutSignature },
    { title: "The rest is locked", figure: "For good", text: "What was left moved to a permanent pool, so the token can still be traded and nobody can pull the money out.", tx: rescue.migrationSignature },
  ];
  return (
    <main id="main" className="premiere">
      <div className="auditorium">
        <div className="premiere-head">
          <h1>{RESCUE.film}</h1>
          <p>
            {RESCUE.studio}, {RESCUE.year}. This film reached its target, so the house is open. It runs for 12 minutes,
            and it is silent.
          </p>
        </div>
        <ScreeningRoom />
      </div>

      <section className="found">
        <h2>The monster nobody could find</h2>
        <div>
          <p>
            {RESCUE.studio} made the first film of Mary Shelley&apos;s story. For many years it was believed lost. In
            the 1950s a Wisconsin collector, Alois Dettlaff, bought a print from his mother-in-law, and took years to
            learn how rare it was.
          </p>
          <p>
            The Library of Congress bought his collection in 2014 and finished restoring the film in 2018.{" "}
            <a href="https://en.wikipedia.org/wiki/Frankenstein_(1910_film)">Read its history</a>.
          </p>
        </div>
      </section>

      <section className="proof">
        <h2>How a rescue ends</h2>
        <ol>
          {steps.map((step) => (
            <li key={step.tx}>
              <h3>{step.title}</h3>
              <b>{step.figure}</b>
              <p>{step.text}</p>
              <a href={explorer("tx", step.tx)} target="_blank" rel="noreferrer">See it on Solana</a>
            </li>
          ))}
        </ol>
        <p className="plain">
          This is a demonstration. I filled the target myself with free test SOL, and the restoration wallet is my own
          test wallet. Limelight had no part in the Library of Congress restoration.
        </p>
        <Link className="primary" href="/app">Help the next film</Link>
      </section>
    </main>
  );
}
