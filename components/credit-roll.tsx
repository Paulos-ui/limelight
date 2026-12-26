import { explorer } from "@/lib/campaign";
import type { CampaignState } from "@/lib/types";

export function CreditRoll({ data }: { data: CampaignState | null }) {
  return (
    <section className="credits" id="credits">
      <h2>Restored with the help of</h2>
      {data && data.credits.length > 0 ? (
        <ul>
          {data.credits.map((credit) => (
            <li key={credit.signature}>
              <a href={explorer("tx", credit.signature)} target="_blank" rel="noreferrer">{credit.name}</a>
            </li>
          ))}
        </ul>
      ) : (
        <p>{data ? "No names yet. Yours could open the credits." : "The credits appear once the pool has loaded."}</p>
      )}
    </section>
  );
}
