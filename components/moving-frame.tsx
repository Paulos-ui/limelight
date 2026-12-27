"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Clip } from "@/lib/clips";
import { drawDamage } from "@/lib/film-frame";

type Props = {
  clip: Clip;
  tint: string;
  /** 1 is rotten, 0 is restored. */
  damage?: number;
  /** Clears the damage from the left edge up to this percentage. */
  clearedTo?: number;
  seed?: number;
  children?: ReactNode;
};

/** Kept lighter than on the stills, so the scene can still be followed. */
const HEAVIEST = 0.62;

/** A few seconds of real film, with its damage laid over the top. It plays only while it is on screen. */
export function MovingFrame({ clip, tint, damage = 0, clearedTo = 0, seed = 33, children }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const rot = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    if (rot.current) drawDamage(rot.current, damage * HEAVIEST, seed);
  }, [damage, seed]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopped.current = true;
      setPaused(true);
    }
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !stopped.current) element.play().catch(() => setPaused(true));
      else element.pause();
    }, { threshold: 0.2 });
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  function toggle() {
    const element = video.current;
    if (!element) return;
    stopped.current = !element.paused;
    setPaused(stopped.current);
    if (stopped.current) element.pause();
    else element.play().catch(() => setPaused(true));
  }

  return (
    <div className="moving">
      <video ref={video} src={clip.src} poster={clip.poster} muted loop playsInline preload="metadata" aria-label={clip.alt} />
      <div className="moving-tint" style={{ background: tint }} />
      <canvas ref={rot} width={800} height={600} aria-hidden="true" style={{ clipPath: `inset(0 0 0 ${clearedTo}%)` }} />
      {children}
      <button type="button" className="moving-toggle" onClick={toggle} aria-label={paused ? "Play the clip" : "Pause the clip"}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? "M7 4l13 8-13 8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} fill="currentColor" /></svg>
      </button>
    </div>
  );
}
