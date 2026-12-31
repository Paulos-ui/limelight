import Link from "next/link";

/** The last strip of the reel: every frame is a group of links. */
export function SiteFooter() {
  return (
    <footer className="reel-end">
      <div className="holes" />
      <div className="reel-frames">
        <nav aria-label="Limelight">
          <h2>Limelight</h2>
          <Link href="/app">Choose a film</Link>
          <Link href="/app/watch/nosferatu">Watch an old film</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/about">About and limits</Link>
        </nav>
        <nav aria-label="Old films">
          <h2>Old films</h2>
          <a href="https://en.wikipedia.org/wiki/Film_preservation">Film preservation</a>
          <a href="https://en.wikipedia.org/wiki/Lost_film">Lost films</a>
        </nav>
        <nav aria-label="Built on">
          <h2>Built on</h2>
          <a href="https://docs.meteora.ag/developer-guides/dbc">Meteora DBC</a>
          <a href="https://solana.com">Solana</a>
          <a href="https://docs.meteora.ag/overview/products/damm-v2/what-is-damm-v2">Meteora DAMM v2</a>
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
          Live on Solana mainnet. Payments are real SOL. No archive has partnered with Limelight
          yet. Film stills are public domain. The damage is added by this site.
        </p>
      </div>
    </footer>
  );
}
