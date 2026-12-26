"use client";
import { useCallback, useEffect, useState } from "react";
import type { CampaignState } from "@/lib/types";

export type CampaignView = {
  data: CampaignState | null;
  problem: "not-launched" | "devnet-unavailable" | null;
  refresh: () => Promise<void>;
};

const REFRESH_MS = 12_000;

export function useCampaign(film?: string): CampaignView {
  const [data, setData] = useState<CampaignState | null>(null);
  const [problem, setProblem] = useState<CampaignView["problem"]>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(film ? `/api/campaign?film=${film}` : "/api/campaign", { cache: "no-store" });
      const body = await response.json();
      if (response.ok) {
        setData(body as CampaignState);
        setProblem(null);
      } else setProblem(body.error === "not-launched" ? "not-launched" : "devnet-unavailable");
    } catch {
      setProblem("devnet-unavailable");
    }
  }, [film]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  return { data, problem, refresh };
}
