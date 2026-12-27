import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CAMPAIGN, explorer } from "@/lib/campaign";
import { readLaunch } from "@/lib/launch";

export const metadata: Metadata = { title: "How it works" };

export default function About() {
  const launch = readLaunch();
  return (
    <>
    <SiteHeader />
    <main id="main" className="about">
      <h1>Why I built Limelight</h1>
      <p>
        About <a href="https://en.wikipedia.org/wiki/Lost_film">75% of silent-era films are lost</a>. Many of the ones
        left sit on nitrate stock that slowly breaks down. Restoring a film costs money, and the people who care about it
        rarely get a way to help or any record that they did.
      </p>
      <p>
        Limelight gives each film its own token launch. Buying the token funds the restoration, clears the damage from
        the film on screen, and puts your name in the credits.
      </p>

      <h2>How to try it</h2>
      <ol>
        <li>Open a Solana wallet and switch it to devnet.</li>
        <li>Get free test SOL from <a href="https://faucet.solana.com">faucet.solana.com</a>.</li>
        <li>Type a name, choose an amount and approve the transaction.</li>
        <li>Watch the next frame clear, then find your name in the credits.</li>
      </ol>

      <h2>How it uses Meteora</h2>
      <p>
        Each film is a Dynamic Bonding Curve pool. The curve&apos;s target is the restoration budget, so its progress is
        the film&apos;s progress. When the target is met, the migration fee sends {CAMPAIGN.restorationPercent}% to the
        restoration wallet and the remaining liquidity moves to a DAMM v2 pool, where it is permanently locked.
      </p>
      <p>
        Names are written in the same transaction as the purchase. The site checks each transaction and only shows a name
        if its wallet really received tokens.
      </p>

      <h2>The first film</h2>
      <p>
        <a href="https://en.wikipedia.org/wiki/The_Evidence_of_the_Film">{CAMPAIGN.film}</a> was made in {CAMPAIGN.year} by
        the {CAMPAIGN.studio}. Its only known copy was found in 1999 on the floor of a projection booth in Superior,
        Montana. The rot you see on the home page is drawn over clean stills to show the idea; the real print does not
        look like that. The film is already preserved in the US National Film Registry, so it is an example here, not a film asking
        for money.
      </p>

      <h2>Limits</h2>
      <ul>
        <li>These are sample campaigns on devnet, for films that are already safe. No archive has partnered with Limelight yet.</li>
        <li>There is no automatic refund if a film misses its target. Backers can sell to the curve, possibly at a loss.</li>
        <li>The restoration wallet is currently a single test wallet. A real campaign needs a shared wallet and an archive behind it.</li>
        <li>Names are public and permanent on Solana.</li>
      </ul>

      {launch && (
        <>
          <h2>Check it yourself</h2>
          <ul className="addresses">
            <li>Pool: <a href={explorer("address", launch.pool)}>{launch.pool}</a></li>
            <li>Token: <a href={explorer("address", launch.mint)}>{launch.mint}</a></li>
            <li>Config: <a href={explorer("address", launch.config)}>{launch.config}</a></li>
          </ul>
        </>
      )}
    </main>
    <SiteFooter />
    </>
  );
}
