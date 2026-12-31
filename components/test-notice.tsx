"use client";
import { usePathname } from "next/navigation";
import { findReel } from "@/lib/films";

/** Says plainly, on every page, where real money is used and where it is not. */
export function TestNotice({ realSlugs }: { realSlugs: readonly string[] }) {
  const path = usePathname();
  const here = realSlugs.map(findReel).find((reel) => reel && path === `/app/film/${reel.slug}`);
  if (here) return <p className="test-notice real">Real SOL on Solana mainnet. {here.title} is an experiment and pays for no restoration.</p>;
  // Older rehearsal pages still open by direct link, and they say plainly what they are.
  if (path === "/app/premiere" || (path.startsWith("/app/film/") && !here)) {
    return <p className="test-notice">An earlier rehearsal on Solana devnet. Payments on this page use free test money.</p>;
  }
  if (realSlugs.length === 0) return <p className="test-notice">Payments use Solana. Each film page says which network.</p>;
  return <p className="test-notice real">Live on Solana mainnet. Payments are real SOL.</p>;
}
