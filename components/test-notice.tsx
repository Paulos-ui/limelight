"use client";
import { usePathname } from "next/navigation";
import { findReel } from "@/lib/films";

/** Says plainly, on every page, where real money is used and where it is not. */
export function TestNotice({ realSlugs }: { realSlugs: readonly string[] }) {
  const path = usePathname();
  if (realSlugs.length === 0) return <p className="test-notice">Test version. Payments use free test money, not real money.</p>;
  const here = realSlugs.map(findReel).find((reel) => reel && path === `/app/film/${reel.slug}`);
  if (here) return <p className="test-notice real">Real SOL on this page. {here.title} is an experiment and pays for no restoration.</p>;
  const names = realSlugs.map((slug) => findReel(slug)?.title).filter(Boolean).join(" and ");
  return <p className="test-notice">The films use free test money. Only {names} use{realSlugs.length === 1 ? "s" : ""} real SOL.</p>;
}
