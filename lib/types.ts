export type Credit = { name: string; signature: string; time: number | null };

export type CampaignState = {
  pool: string;
  mint: string;
  progress: number;
  raisedSol: number;
  targetSol: number;
  complete: boolean;
  credits: Credit[];
};
