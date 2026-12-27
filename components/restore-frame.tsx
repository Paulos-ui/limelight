"use client";
import { useState } from "react";
import { CLIPS } from "@/lib/clips";
import { MovingFrame } from "./moving-frame";

/** Moving film, clean on the left and rotten on the right. The visitor moves the light between them. */
export function RestoreFrame() {
  const [split, setSplit] = useState(52);
  return (
    <div className="restore">
      <MovingFrame clip={CLIPS.evidence} tint="#ffd08a" damage={1} clearedTo={split}>
        <div className="light" style={{ left: `${split}%` }} aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Move the light across the film to restore it"
          aria-valuetext={`${split}% restored`}
        />
      </MovingFrame>
    </div>
  );
}
