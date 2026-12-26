"use client";
import { useEffect, useRef, useState } from "react";
import { drawFrame } from "@/lib/film-frame";
import { currentFrame, FRAME_COUNT, frameDamage } from "@/lib/frames";
import { STILLS } from "@/lib/stills";

const WIDTH = 520;
const HEIGHT = 390;
/** Trims the scan's soft edges. The stills are 576 by 432. */
const CROP = { x: 8, y: 6, width: 560, height: 420 };
const TINT = "#ffc665";
const CLEAN_MS = 1100;

/** Eight frames whose damage follows the pool's real funding progress. */
export function FilmStrip({ progress }: { progress: number }) {
  const strip = useRef<HTMLDivElement>(null);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const [photos, setPhotos] = useState<HTMLImageElement[] | null>(null);
  const shown = useRef<number[]>([]);

  useEffect(() => {
    let active = true;
    const loaded = STILLS.map(async (still) => {
      const image = new Image();
      image.src = still.src;
      await image.decode();
      return image;
    });
    Promise.all(loaded).then(
      (images) => active && setPhotos(images),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!photos) return;
    const target = frameDamage(progress);
    const paint = (i: number, damage: number) => {
      const canvas = canvases.current[i];
      const photo = photos[i];
      if (!canvas || !photo) return;
      drawFrame(canvas, photo, CROP, damage, TINT, 31 + i);
      shown.current[i] = damage;
    };
    if (shown.current.length === 0) {
      target.forEach((damage, i) => paint(i, damage));
      return;
    }
    const from = [...shown.current];
    const changed = target.flatMap((damage, i) => (damage === from[i] ? [] : [i]));
    if (changed.length === 0) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focus = canvases.current[currentFrame(progress) ?? FRAME_COUNT - 1];
    if (strip.current && focus) {
      strip.current.scrollTo({
        left: focus.offsetLeft - (strip.current.clientWidth - focus.clientWidth) / 2,
        behavior: calm ? "auto" : "smooth",
      });
    }
    if (calm) {
      changed.forEach((i) => paint(i, target[i]!));
      return;
    }
    const start = performance.now();
    let request = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / CLEAN_MS));
      changed.forEach((i) => paint(i, t === 1 ? target[i]! : from[i]! + (target[i]! - from[i]!) * t));
      if (t < 1) request = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(request);
  }, [progress, photos]);

  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    let origin: { x: number; left: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") origin = { x: e.clientX, left: element.scrollLeft };
    };
    const move = (e: PointerEvent) => {
      if (origin) element.scrollLeft = origin.left - (e.clientX - origin.x);
    };
    const up = () => (origin = null);
    element.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
  }, []);

  const damage = frameDamage(progress);
  return (
    <div ref={strip} className="strip" tabIndex={0} role="region" aria-label="Film strip, eight frames. Scroll sideways to see them all.">
      <div className="strip-inner">
        <div className="holes" />
        <div className="frames">
          {damage.map((d, i) => (
            <canvas
              key={i}
              ref={(node) => {
                canvases.current[i] = node;
              }}
              width={WIDTH}
              height={HEIGHT}
              role="img"
              aria-label={`Frame ${i + 1}: ${STILLS[i]?.alt} ${d === 0 ? "Restored." : d === 1 ? "Badly damaged." : `${Math.round((1 - d) * 100)}% restored.`}`}
            />
          ))}
        </div>
        <div className="holes" />
      </div>
    </div>
  );
}
