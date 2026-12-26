import Link from "next/link";

/** The last strip of the reel: every frame is a group of links. */
export function SiteFooter() {
  return (
    <footer className="reel-end">
      <div className="holes" />
      <div className="reel-frames">
        <nav aria-label="Limelight">
          <h2>Limelight</h2>
          <Link href="/app">Open the app</Link>
          <Link href="/app/premiere">The premiere</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/about">About and limits</Link>
        </nav>
        <nav aria-label="The film">
          <h2>The film</h2>
          <a href="https://en.wikipedia.org/wiki/The_Evidence_of_the_Film">Its history</a>
          <a href="https://commons.wikimedia.org/wiki/File:The_Evidence_of_The_Film_(1913).webm">Watch it in full</a>
          <a href="https://en.wikipedia.org/wiki/Lost_film">Lost films</a>
        </nav>
        <nav aria-label="Built on">
          <h2>Built on</h2>
          <a href="https://docs.meteora.ag/developer-guides/dbc">Meteora DBC</a>
          <a href="https://solana.com">Solana</a>
          <a href="https://faucet.solana.com">Free test SOL</a>
        </nav>
        <nav aria-label="Maker">
          <h2>Made by Jayking</h2>
          <a href="https://x.com/__Official__1">X</a>
          <a href="https://github.com/paulos-ui">GitHub</a>
          <a href="https://meteco.xyz/shipmas/">Meteora Shipmas</a>
        </nav>
      </div>
      <div className="holes" />
      <div className="end-card">
        <img src="/brand/wordmark-on-dark.svg" alt="" />
        <p>
          A sample campaign on Solana&apos;s test network, using free test SOL. No archive has partnered with Limelight
          yet. Film stills are public domain, from a Library of Congress print. The damage is added by this site.
        </p>
      </div>
    </footer>
  );
}
