import { REELS } from "./films";
import { readLaunch } from "./launch";

/** Slugs of the experiments that have launched, so their pages and rows show. Reads `data/`, so server only. */
export function liveReels(): string[] {
  return REELS.filter((reel) => readLaunch(reel.record) !== null).map((reel) => reel.slug);
}

/** Slugs of the experiments that took real SOL. */
export function realReels(): string[] {
  return REELS.filter((reel) => readLaunch(reel.record)?.cluster === "mainnet").map((reel) => reel.slug);
}
