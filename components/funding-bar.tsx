import { FRAME_COUNT, framesSaved } from "@/lib/frames";
import type { CampaignView } from "./use-campaign";

/** How far a film has got, in words anyone can follow. */
export function FundingBar({ data, problem }: Pick<CampaignView, "data" | "problem">) {
  if (!data) {
    return <p className="funding" role="status">{problem ? "The latest total can't be loaded right now. Trying again shortly." : "Loading the latest total…"}</p>;
  }
  const percent = Math.floor(data.progress * 100);
  return (
    <div className="funding">
      <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Funded">
        <span style={{ width: `${percent}%` }} />
      </div>
      <p><b>{percent}% funded</b><span>{framesSaved(data.progress)} of {FRAME_COUNT} frames saved</span></p>
    </div>
  );
}
