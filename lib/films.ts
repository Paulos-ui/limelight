import { CAMPAIGN, RESCUE } from "./campaign";
import { GATES_STILLS, type Still, STILLS } from "./stills";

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
  {
    slug: "within-our-gates",
    title: "Within Our Gates",
    year: 1920,
    maker: "Oscar Micheaux",
    tokenName: "Limelight Within Our Gates",
    tokenSymbol: "REEL3",
    targetSol: 1,
    record: "within-our-gates.json",
    found: "Believed lost for decades, until a single print was found in Spain in 1979.",
    story: [
      "Oscar Micheaux wrote, directed and produced this drama about Black life in America under Jim Crow. It is the oldest known surviving film by an African-American director.",
      "The one print left was in Spain, under the title La Negra, and most of its English title cards were gone. The Library of Congress translated the Spanish ones back and restored the film in 1993. One short sequence is still missing.",
    ],
    history: "https://en.wikipedia.org/wiki/Within_Our_Gates",
    stills: GATES_STILLS,
    tint: { page: "#8fb8c9", glow: "#d3e9f0", deep: "#1f4556", frame: "#a9d3e4" },
  },
];

export const SAVED_FILM = { slug: "frankenstein", title: RESCUE.film, year: RESCUE.year, tokenSymbol: RESCUE.tokenSymbol, targetSol: RESCUE.targetSol } as const;

export function findFilm(slug: string | null | undefined): OpenFilm | null {
  return FILMS.find((film) => film.slug === slug) ?? null;
}
