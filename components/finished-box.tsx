import { explorer } from "@/lib/campaign";
import type { Cluster } from "@/lib/cluster";
import type { CampaignState } from "@/lib/types";
import type { CampaignView } from "./use-campaign";
import { FundingBar } from "./funding-bar";
import { PoolTrade } from "./pool-trade";

export type Finished = { cluster: Cluster; permanentPool: string; migrationSignature: string; finishedAt: string };

/** Shown in place of the pay form once the target is filled and the pool is locked. */
export function FinishedBox({ finished, data, problem, experiment, symbol }: { finished: Finished; data: CampaignState | null; problem: CampaignView["problem"]; experiment: boolean; symbol: string }) {
  const day = new Date(finished.finishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <section className="pay" aria-labelledby="finished-title">
      <h2 id="finished-title">{experiment ? "The test has run" : "Fully funded"}</h2>
      <FundingBar data={data} problem={problem} experiment={experiment} />
      <p>
        The target was filled and, on {day}, everything raised was moved into a permanent pool. Nobody can take it out, including me.
        The launch is closed, but its token still trades on that pool below.
      </p>
      <p><a href={explorer("address", finished.permanentPool, finished.cluster)} target="_blank" rel="noreferrer">See the locked pool</a></p>
      <p><a href={explorer("tx", finished.migrationSignature, finished.cluster)} target="_blank" rel="noreferrer">See the transaction that locked it</a></p>
      {data && <PoolTrade cluster={finished.cluster} pool={finished.permanentPool} mint={data.mint} symbol={symbol} />}
    </section>
  );
}
