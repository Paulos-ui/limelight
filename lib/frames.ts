export const FRAME_COUNT = 8;

/** Damage for each frame, 1 (rotten) to 0 (restored), from funding progress between 0 and 1. */
export function frameDamage(progress: number, count = FRAME_COUNT): number[] {
  const safe = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  return Array.from({ length: count }, (_, i) => {
    const filled = Math.min(1, Math.max(0, safe * count - i));
    return Number((1 - filled).toFixed(4));
  });
}

export function framesSaved(progress: number, count = FRAME_COUNT): number {
  return frameDamage(progress, count).filter((d) => d === 0).length;
}

/** Index of the frame the next purchase goes toward, or null when every frame is restored. */
export function currentFrame(progress: number, count = FRAME_COUNT): number | null {
  const i = frameDamage(progress, count).findIndex((d) => d > 0);
  return i === -1 ? null : i;
}
