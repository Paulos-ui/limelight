import { explorer } from "@/lib/campaign";
import type { CampaignState } from "@/lib/types";

type Props = { data: CampaignState | null; heading?: string; closed?: boolean; closingNote?: string };

export function CreditRoll({ data, heading = "Restored with the help of", closed = false, closingNote }: Props) {
  return (
    <section className="credits" id="credits">
      <h2>{heading}</h2>
      {data && data.credits.length > 0 ? (
        <ul>
          {data.credits.map((credit) => (
            <li key={credit.signature}>
              <a href={explorer("tx", credit.signature, data.cluster)} target="_blank" rel="noreferrer">{credit.name}</a>
            </li>
          ))}
        </ul>
      ) : (
        <p>{!data ? "The credits are loading." : closed ? (closingNote ?? "The launch closed before anyone left a name.") : "No names yet. Yours could open the credits."}</p>
      )}
    </section>
  );
}
