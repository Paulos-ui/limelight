"use client";
import { useEffect, useState } from "react";

/** Keeps the way to pay within reach whenever the pay button itself is off screen. */
export function PayBar({ title, percent }: { title: string; percent: number | null }) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const button = document.querySelector("#pay .pay-action");
    if (!button) return;
    const watcher = new IntersectionObserver(([entry]) => setAway(!entry?.isIntersecting));
    watcher.observe(button);
    return () => watcher.disconnect();
  }, []);
  if (!away) return null;
  return (
    <div className="pay-bar">
      <p><b>{title}</b>{percent !== null && <span>{percent}% funded</span>}</p>
      <a className="primary" href="#pay">Pay to help</a>
    </div>
  );
}
