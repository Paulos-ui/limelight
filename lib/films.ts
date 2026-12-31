import { CAMPAIGN, RESCUE } from "./campaign";
import { type Clip, CLIPS } from "./clips";
import { GATES_STILLS, type Still, STILLS, TEST_STILLS } from "./stills";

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
  clip?: Clip;
  tint: Tint;
  /** SOL amounts offered in the form. */
  amounts: readonly string[];
  /** Set for the launch that is only an experiment, which needs different words everywhere. */
  experiment?: { uri: string };
  /** Shown in the credits once a finished launch has no names. */
  closingNote?: string;
  /** A launch fee that starts high and falls, so a bot buying in the first seconds pays most of its SOL in fees. */
  launchFee?: LaunchFee;
};

export type LaunchFee = { startBps: number; endBps: number; periods: number; seconds: number };

const FILM_AMOUNTS = ["0.05", "0.125", "0.25"];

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
    clip: CLIPS.evidence,
    tint: { page: "#f3ae34", glow: "#ffd98a", deep: "#8f2f14", frame: "#ffc665" },
    amounts: FILM_AMOUNTS,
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
    clip: CLIPS.gates,
    tint: { page: "#8fb8c9", glow: "#d3e9f0", deep: "#1f4556", frame: "#a9d3e4" },
    amounts: FILM_AMOUNTS,
  },
];

/** A tiny launch that saves nothing and says so. It stays hidden until its launch is recorded. */
export const EXPERIMENT: OpenFilm = {
  slug: "test-reel",
  title: "The Test Reel",
  year: 2026,
  maker: "Limelight",
  tokenName: "Limelight Test Reel",
  tokenSymbol: "TESTREEL",
  targetSol: 0.1,
  record: "experiment.json",
  found: "Not a film. An experiment in launching a token, and it pays for no restoration.",
  story: [
    "Before a film, a projectionist would run a strip of countdown numbers to check that the machine worked. This is that strip for Limelight.",
    "It launches the way a film would, but there is no film behind it. Nothing raised here pays for a restoration, and none of it is paid out to me. If it reaches its target, everything raised is locked in the token's permanent pool.",
  ],
  history: "https://en.wikipedia.org/wiki/Film_leader",
  stills: TEST_STILLS,
  tint: { page: "#e79a84", glow: "#ffd9cc", deep: "#5a1a1a", frame: "#ffb8a3" },
  amounts: ["0.01", "0.025", "0.05"],
  experiment: { uri: "https://limelight-ivory.vercel.app/token/test-reel.json" },
  closingNote:
    "No names. One wallet bought the whole 0.1 SOL target 2 seconds after the pool went live, before anyone else could pay. The public record below shows that buy.",
};

/** The second experiment, launched with the fee that the first one lacked. It stays hidden until its launch is recorded. */
export const SECOND_REEL: OpenFilm = {
  slug: "reel-two",
  title: "Reel Two",
  year: 2026,
  maker: "Limelight",
  tokenName: "Limelight Reel Two",
  tokenSymbol: "REELTWO",
  targetSol: 1,
  record: "reel-two.json",
  found: "The second experiment, built so a bot can't take the whole launch in 2 seconds. It pays for no restoration.",
  story: [
    "On The Test Reel, one wallet bought the whole 0.1 SOL target 2 seconds after the pool went live. Reel Two is the same experiment with a guard against that.",
    "The fee on every purchase starts at 50% and falls to 1% over the first 10 minutes. A bot that buys in the first seconds pays half its SOL in fees, while people who arrive a few minutes later pay little. The target is 1 SOL, ten times bigger.",
    "Until the target is met, anyone can sell their tokens back for SOL. Nothing raised pays for a restoration and none of it is paid out to me. At the target, everything raised is locked in the token's permanent pool.",
  ],
  history: "https://en.wikipedia.org/wiki/Film_leader",
  stills: TEST_STILLS,
  tint: { page: "#9fc58a", glow: "#e2f4d6", deep: "#1f3d1a", frame: "#c4e3b2" },
  amounts: ["0.01", "0.025", "0.05"],
  experiment: { uri: "https://limelight-ivory.vercel.app/token/reel-two.json" },
  launchFee: { startBps: 5000, endBps: 100, periods: 10, seconds: 600 },
};

/** Experiments the launch desk can launch, in the order they were made. */
export const REELS: readonly OpenFilm[] = [EXPERIMENT, SECOND_REEL];

export function findReel(slug: string | null | undefined): OpenFilm | null {
  return REELS.find((film) => film.slug === slug) ?? null;
}

/** The fee a purchase pays this many seconds after launch, in basis points. It falls by the same share each period. */
export function launchFeeBps(fee: LaunchFee, secondsSinceLaunch: number): number {
  const period = Math.min(fee.periods, Math.max(0, Math.floor(secondsSinceLaunch / (fee.seconds / fee.periods))));
  return Math.round(fee.startBps * (fee.endBps / fee.startBps) ** (period / fee.periods));
}

export const SAVED_FILM = { slug: "frankenstein", title: RESCUE.film, year: RESCUE.year, tokenSymbol: RESCUE.tokenSymbol, targetSol: RESCUE.targetSol } as const;

export function findFilm(slug: string | null | undefined): OpenFilm | null {
  return [...FILMS, ...REELS].find((film) => film.slug === slug) ?? null;
}
