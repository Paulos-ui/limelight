import type { Cluster } from "./cluster";

export type Credit = { name: string; signature: string; time: number | null };

export type CampaignState = {
  cluster: Cluster;
  pool: string;
  mint: string;
  progress: number;
  raisedSol: number;
  targetSol: number;
  complete: boolean;
  credits: Credit[];
};

export type BackerTrade = { signature: string; time: number | null; sol: number; tokens: number; name: string | null };

export type BackedFilm = {
  cluster: Cluster;
  title: string;
  year: number;
  symbol: string;
  tokens: number;
  /** SOL paid in minus SOL taken back out, over the trades listed. */
  netSol: number;
  targetSol: number;
  trades: BackerTrade[];
  /** True when older trades exist beyond the ones listed. */
  more: boolean;
};

export type Backer = {
  address: string;
  /** The name on the most recent purchase that carried one. */
  name: string | null;
  films: BackedFilm[];
};
