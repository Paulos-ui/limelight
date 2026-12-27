export function shortAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

/** How many frames an amount of SOL pays for, to one decimal place. */
export function framesWorth(sol: number, targetSol: number, count: number): number {
  if (!(sol > 0) || !(targetSol > 0)) return 0;
  return Math.min(count, Math.floor((sol / targetSol) * count * 10 + 1e-6) / 10);
}

export function frameLabel(frames: number): string {
  if (frames < 1) return `about ${frames} of a frame`;
  return frames === 1 ? "about 1 frame" : `about ${frames} frames`;
}
