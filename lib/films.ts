import { CAMPAIGN, RESCUE } from "./campaign";
import { type Still, STILLS } from "./stills";

/** Silent films were tinted by scene, so each film brings its own colours to its page. */
export type Tint = { page: string; glow: string; deep: string; frame: string };

export type OpenFilm = {
  slug: string;
  title: string;
  year: number;
  maker: string;
  tokenName: string;
  tokenSymbol: string;
  targetSol: number;
  /** The file in `data/` that records its launch. */
  record: string;
  /** Where it was found, in one line for the shelf. */
  found: string;
  story: string[];
  history: string;
  stills: readonly Still[];
  tint: Tint;
};

export const FILMS: readonly OpenFilm[] = [
  {
    slug: "the-evidence-of-the-film",
    title: CAMPAIGN.film,
    year: CAMPAIGN.year,
    maker: CAMPAIGN.studio,
    tokenName: CAMPAIGN.tokenName,
    tokenSymbol: CAMPAIGN.tokenSymbol,
    targetSol: CAMPAIGN.targetSol,
    record: "launch.json",
    found: "Found in 1999 on the floor of a projection booth in Superior, Montana.",
    story: [
      "A messenger boy is blamed for a theft, until his sister spots the truth in a strip of film. The Thanhouser Company made it in 1913, and for decades nobody could watch it.",
      "Its only known copy turned up in 1999, on the floor of a projection booth in Montana. A film about a film proving the truth was saved by a film left on a floor.",
    ],
    history: "https://en.wikipedia.org/wiki/The_Evidence_of_the_Film",
    stills: STILLS,
    tint: { page: "#f3ae34", glow: "#ffd98a", deep: "#8f2f14", frame: "#ffc665" },
  },
];

export const SAVED_FILM = { slug: "frankenstein", title: RESCUE.film, year: RESCUE.year, tokenSymbol: RESCUE.tokenSymbol, targetSol: RESCUE.targetSol } as const;

export function findFilm(slug: string | null | undefined): OpenFilm | null {
  return FILMS.find((film) => film.slug === slug) ?? null;
}
