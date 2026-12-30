"use client";
import { usePathname } from "next/navigation";
import { EXPERIMENT } from "@/lib/films";

/** Says plainly, on every page, where real money is used and where it is not. */
export function TestNotice({ realMoney }: { realMoney: boolean }) {
  const path = usePathname();
  if (!realMoney) return <p className="test-notice">Test version. Payments use free test money, not real money.</p>;
  if (path === `/app/film/${EXPERIMENT.slug}`) {
    return <p className="test-notice real">Real SOL on this page. The Test Reel is an experiment and pays for no restoration.</p>;
  }
  return <p className="test-notice">The films use free test money. Only The Test Reel uses real SOL.</p>;
}
