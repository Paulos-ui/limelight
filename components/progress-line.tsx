import { FRAME_COUNT, framesSaved } from "@/lib/frames";
import type { CampaignView } from "./use-campaign";

export function ProgressLine({ data, problem }: Pick<CampaignView, "data" | "problem">) {
  return (
    <p className="count" role="status">
      {data && `${framesSaved(data.progress)} of ${FRAME_COUNT} frames saved, ${data.raisedSol.toFixed(3)} of ${data.targetSol} SOL raised on ${data.cluster}`}
      {!data && !problem && "Reading the pool from Solana…"}
      {problem === "not-launched" && "This has not been launched yet."}
      {!data && problem === "devnet-unavailable" && "Solana is not answering right now. Trying again shortly."}
    </p>
  );
}
