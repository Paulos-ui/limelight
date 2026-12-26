"use client";
import { useEffect, useRef, useState } from "react";
import { drawFrame } from "@/lib/film-frame";
import { STILLS } from "@/lib/stills";

const WIDTH = 800;
const HEIGHT = 600;
const CROP = { x: 8, y: 6, width: 560, height: 420 };
const STILL = STILLS[2];

/** One frame, rotten on the right and clean on the left, split wherever the visitor moves the light. */
export function RestoreFrame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [sides, setSides] = useState<{ clean: HTMLCanvasElement; rotten: HTMLCanvasElement } | null>(null);
  const [split, setSplit] = useState(66);

  useEffect(() => {
    let active = true;
    const image = new Image();
    image.src = STILL.src;
    image.decode().then(
      () => {
        if (!active) return;
        const side = (damage: number) => {
          const target = document.createElement("canvas");
          target.width = WIDTH;
          target.height = HEIGHT;
          drawFrame(target, image, CROP, damage, "#ffd08a", 33);
          return target;
        };
        setSides({ clean: side(0), rotten: side(1) });
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !sides) return;
    const x = Math.round((WIDTH * split) / 100);
    ctx.drawImage(sides.rotten, 0, 0);
    if (x > 0) ctx.drawImage(sides.clean, 0, 0, x, HEIGHT, 0, 0, x, HEIGHT);
    if (split > 0 && split < 100) {
      const glow = ctx.createLinearGradient(x - 70, 0, x + 6, 0);
      glow.addColorStop(0, "rgba(255,217,138,0)");
      glow.addColorStop(1, "rgba(255,217,138,.75)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 70, 0, 76, HEIGHT);
      ctx.fillStyle = "#fff3d6";
      ctx.fillRect(x + 2, 0, 5, HEIGHT);
    }
  }, [sides, split]);

  return (
    <div className="restore">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label={`${STILL.alt} ${split}% restored.`} />
      <input
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        aria-label="Move the light across the frame"
        aria-valuetext={`${split}% restored`}
      />
    </div>
  );
}
