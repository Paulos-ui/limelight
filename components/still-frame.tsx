"use client";
import { useEffect, useRef } from "react";
import { CROP, drawFrame } from "@/lib/film-frame";
import type { Still } from "@/lib/stills";

type Props = { still: Still; damage: number; tint: string; seed: number };

/** One still, as damaged as the film really is. */
export function StillFrame({ still, damage, tint, seed }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    const image = new Image();
    image.src = still.src;
    image.decode().then(
      () => active && canvas.current && drawFrame(canvas.current, image, CROP, damage, tint, seed),
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [still.src, damage, tint, seed]);
  return <canvas ref={canvas} width={800} height={600} role="img" aria-label={still.alt} />;
}
