import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { EXPERIMENT } from "@/lib/films";
import { type DeskRecord, readLaunch } from "@/lib/launch";

export const metadata: Metadata = { title: "How it works" };

export default function About() {
  const launch = readLaunch(EXPERIMENT.record) as DeskRecord | null;
  return (
    <>
    <SiteHeader />
    <main id="main" className="about">
      <h1>Why I built Limelight</h1>
      <p>
        About <a href="https://en.wikipedia.org/wiki/Lost_film">75% of silent-era films are lost</a>. Many of the ones
        left are slowly breaking down. Restoring a film costs money, and the people who care about it rarely get a way to
        help or any record that they did.
      </p>
      <p>
        Limelight gives each film its own page and its own target. When you pay, the damage on the film clears a little
        and your name goes into its credits. When the target is met, the film opens for everyone to watch.
      </p>

      <h2>How to try it</h2>
      <ol>
        <li>Get a Solana wallet such as Phantom or Solflare, on Solana mainnet, with a little SOL in it.</li>
        <li>Open a live launch, such as <a href="/app/film/test-reel">The Test Reel</a>.</li>
        <li>Choose an amount, read what you get and the fee, then approve it in your wallet.</li>
        <li>Check the receipt on the public record. Every payment shows there.</li>
      </ol>

      <h2>How it works underneath</h2>
      <p>
        Each film is a token launch on Meteora&apos;s Dynamic Bonding Curve on Solana. The curve&apos;s target is the
        restoration budget. A payment buys the film&apos;s tokens, so the price rises as the target fills and falls if
        people sell. At the target, the migration fee sends {CAMPAIGN.restorationPercent}% to the restoration wallet, and
        the remaining liquidity moves to a DAMM v2 pool, where it is permanently locked.
      </p>
      <p>
        Names are written in the same transaction as the payment. The site checks each one and only shows a name if its
        wallet really received tokens.
      </p>

      <h2>The first launch</h2>
      <p>
        The Test Reel went live on Solana mainnet on 30 December 2026. It has no film behind it and pays for no
        restoration: it was built to prove the whole launch works with real SOL. It filled its 0.1 SOL target, and
        everything raised moved into a DAMM v2 pool that is locked for good. One wallet bought the whole target 2
        seconds after the pool opened, so the next launch, Reel Two, starts with a 50% fee that falls to 1% over 10
        minutes. Anyone can still buy and sell The Test Reel&apos;s token on its locked pool.
      </p>

      <h2>Limits</h2>
      <ul>
        <li>No archive has partnered with Limelight yet, so no film restoration is raising money today. The Test Reel is an experiment and its token may be worth nothing.</li>
        <li>There is no automatic refund if a film misses its target. Backers can sell to the curve, possibly at a loss.</li>
        <li>A restoration campaign needs a shared wallet and an archive behind it before it launches.</li>
        <li>Names are public and permanent on Solana.</li>
      </ul>

      {launch && (
        <>
          <h2>Check it yourself</h2>
          <ul className="addresses">
            <li>Sale (pool): <a href={explorer("address", launch.pool, launch.cluster)}>{launch.pool}</a></li>
            <li>Token: <a href={explorer("address", launch.mint, launch.cluster)}>{launch.mint}</a></li>
            <li>Config: <a href={explorer("address", launch.config, launch.cluster)}>{launch.config}</a></li>
            {launch.permanentPool && <li>Locked pool: <a href={explorer("address", launch.permanentPool, launch.cluster)}>{launch.permanentPool}</a></li>}
          </ul>
        </>
      )}
    </main>
    <SiteFooter />
    </>
  );
}
