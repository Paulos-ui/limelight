import { RESCUE } from "./campaign";
import { type Clip, CLIPS } from "./clips";
import { FILMS, type OpenFilm, REELS } from "./films";

export type Genre = "Horror" | "Science fiction" | "Comedy" | "Drama" | "Crime";

/** A film anyone can watch now, streamed from its public domain copy on Wikimedia Commons. */
export type ArchiveFilm = {
  slug: string;
  title: string;
  year: number;
  maker: string;
  genres: readonly Genre[];
  minutes: number;
  /** One line for the posters and the top of the page. */
  line: string;
  story: readonly string[];
  /** Who looked after the film so it survived. */
  keeper: string;
  history: string;
  preview: Clip;
  /** The Commons file, as its path under /wikipedia/commons/. */
  file: { path: string; name: string; quality: "480p" | "360p" };
};

const commons = (path: string, name: string) => `https://upload.wikimedia.org/wikipedia/commons/transcoded/${path}/${name}/${name}`;

export function streamUrl(film: ArchiveFilm): string {
  return `${commons(film.file.path, film.file.name)}.${film.file.quality}.vp9.webm`;
}

export function commonsPage(film: ArchiveFilm): string {
  return `https://commons.wikimedia.org/wiki/File:${film.file.name}`;
}

export const ARCHIVE: readonly ArchiveFilm[] = [
  {
    slug: "nosferatu",
    title: "Nosferatu",
    year: 1922,
    maker: "F. W. Murnau",
    genres: ["Horror"],
    minutes: 92,
    line: "A shadow climbs the stairs. The vampire film every other one learned from.",
    story: [
      "An estate agent travels to the Carpathians to sell a house to Count Orlok, and brings the count home with him. Murnau shot much of it on real locations, which was rare in 1922, and it still looks like nothing else.",
      "A court ordered every print destroyed after a copyright case brought by Bram Stoker's widow. Copies had already gone abroad, and those are why it survives.",
    ],
    keeper: "Prints that had left Germany before the 1925 order to destroy them",
    history: "https://en.wikipedia.org/wiki/Nosferatu",
    preview: { src: "/clips/nosferatu.mp4", poster: "/clips/nosferatu.jpg", alt: "Hutter, frightened, after his journey in Nosferatu, 1922." },
    file: { path: "7/78", name: "Nosferatu_(1922).webm", quality: "480p" },
  },
  {
    slug: "the-cabinet-of-dr-caligari",
    title: "The Cabinet of Dr. Caligari",
    year: 1920,
    maker: "Robert Wiene",
    genres: ["Horror", "Crime"],
    minutes: 75,
    line: "Painted shadows, crooked streets and a sleepwalker who kills on command.",
    story: [
      "A fairground showman exhibits a sleepwalker who can predict the future, and murders begin in the town. The sets are painted canvas, with the light and shadow drawn straight onto them.",
      "It is remembered for its twist ending. The 2014 restoration went back to the original camera negative and filled the gaps from old prints.",
    ],
    keeper: "The Friedrich-Wilhelm-Murnau-Stiftung",
    history: "https://en.wikipedia.org/wiki/The_Cabinet_of_Dr._Caligari",
    preview: { src: "/clips/caligari.mp4", poster: "/clips/caligari.jpg", alt: "Cesare the sleepwalker, eyes closed, in The Cabinet of Dr. Caligari, 1920." },
    file: { path: "8/88", name: "The_Cabinet_of_Dr._Caligari_(1920).webm", quality: "480p" },
  },
  {
    slug: "a-trip-to-the-moon",
    title: "A Trip to the Moon",
    year: 1902,
    maker: "Georges Méliès",
    genres: ["Science fiction", "Comedy"],
    minutes: 13,
    line: "Astronomers fire a shell into the moon's eye. The first science fiction film.",
    story: [
      "Six astronomers build a giant cannon, land in the eye of the man in the moon and run from its people. Méliès was a stage magician, and every trick in it is done in the camera.",
      "In 1923, broke and bitter, Méliès burned his own negatives. This film survived through copies sold around the world, one of them coloured by hand, frame by frame."
    ],
    keeper: "Copies that outlived Méliès' own collection",
    history: "https://en.wikipedia.org/wiki/A_Trip_to_the_Moon",
    preview: { src: "/clips/moon.mp4", poster: "/clips/moon.jpg", alt: "The rocket lands in the eye of the man in the moon, in A Trip to the Moon, 1902." },
    file: { path: "6/6d", name: "Le_Voyage_dans_la_Lune_(1902).webm", quality: "480p" },
  },
  {
    slug: "the-immigrant",
    title: "The Immigrant",
    year: 1917,
    maker: "Charlie Chaplin",
    genres: ["Comedy", "Drama"],
    minutes: 21,
    line: "A rough crossing to America, a lost coin and a meal nobody can pay for.",
    story: [
      "The Tramp crosses the Atlantic on a rolling ship, meets a young woman and her mother, and later tries to buy her dinner with a coin he no longer has.",
      "Chaplin shot far more film than he used and kept reworking the story. He later said it touched him more than any other film he made.",
    ],
    keeper: "Public domain copies held by film archives",
    history: "https://en.wikipedia.org/wiki/The_Immigrant_(1917_film)",
    preview: { src: "/clips/immigrant.mp4", poster: "/clips/immigrant.jpg", alt: "The Tramp sits beside a young woman comforting her mother, in The Immigrant, 1917." },
    file: { path: "8/8d", name: "The_Immigrant_(1917).webm", quality: "360p" },
  },
  {
    slug: "one-week",
    title: "One Week",
    year: 1920,
    maker: "Buster Keaton and Edward F. Cline",
    genres: ["Comedy"],
    minutes: 24,
    line: "Newlyweds build a kit house. Someone has swapped the numbers on the boxes.",
    story: [
      "A couple are given a house to build themselves, and a jealous rival renumbers the parts. What goes up is a crooked, spinning disaster.",
      "It was the first of Keaton's own short comedies to reach cinemas, and it made his name.",
    ],
    keeper: "Public domain copies held by film archives",
    history: "https://en.wikipedia.org/wiki/One_Week_(1920_film)",
    preview: { src: "/clips/one-week.mp4", poster: "/clips/one-week.jpg", alt: "A crooked, wrongly built house in One Week, 1920." },
    file: { path: "f/f0", name: "One_Week_(1920).webm", quality: "480p" },
  },
];

export function findArchiveFilm(slug: string | null | undefined): ArchiveFilm | null {
  return ARCHIVE.find((film) => film.slug === slug) ?? null;
}

/** One poster on the home page, whatever kind of title it is. */
export type Card = {
  key: string;
  title: string;
  year: number;
  maker: string;
  line: string;
  href: string;
  clip: Clip;
  /** Saving films show how far they are; everything else is ready to watch. */
  saving?: OpenFilm;
  label: string;
};

const SAVING_GENRES: Record<string, readonly Genre[]> = {
  "the-evidence-of-the-film": ["Crime", "Drama"],
  "within-our-gates": ["Drama"],
};

const archiveCard = (film: ArchiveFilm): Card => ({
  key: film.slug, title: film.title, year: film.year, maker: film.maker, line: film.line,
  href: `/app/watch/${film.slug}`, clip: film.preview, label: `${film.minutes} min`,
});

const savingCard = (film: OpenFilm): Card => ({
  key: film.slug, title: film.title, year: film.year, maker: film.maker, line: film.found,
  href: `/app/film/${film.slug}`, clip: film.clip ?? { src: "", poster: film.stills[film.stills.length - 1]!.src, alt: film.title },
  saving: film, label: film.experiment ? "Real SOL" : "Being saved",
});

export const FRANKENSTEIN_CARD: Card = {
  key: "frankenstein", title: RESCUE.film, year: RESCUE.year, maker: RESCUE.studio,
  line: "The first film saved on Limelight. Believed lost for years, until a collector turned out to have a print.",
  href: "/app/premiere", clip: CLIPS.frankenstein, label: "Saved here",
};

export type Row = { title: string; note?: string; cards: readonly Card[] };

/** The rows on the home page, top to bottom. A film can sit in more than one. */
export function homeRows(live: readonly string[]): Row[] {
  const saving = [...FILMS.map(savingCard), ...REELS.filter((reel) => live.includes(reel.slug)).map(savingCard)];
  const byGenre = (genre: Genre): Card[] => [
    ...FILMS.filter((film) => SAVING_GENRES[film.slug]?.includes(genre)).map(savingCard),
    ...(genre === "Horror" ? [FRANKENSTEIN_CARD] : []),
    ...ARCHIVE.filter((film) => film.genres.includes(genre)).map(archiveCard),
  ];
  return [
    { title: "Being saved now", note: "Pay a little, clear some damage and get your name in the credits.", cards: saving },
    { title: "Ready to watch", note: "Saved here or kept safe by archives. Free to watch, all of it.", cards: [FRANKENSTEIN_CARD, ...ARCHIVE.map(archiveCard)] },
    { title: "Horror", cards: byGenre("Horror") },
    { title: "Comedy", cards: byGenre("Comedy") },
    { title: "Science fiction", cards: byGenre("Science fiction") },
    { title: "Drama and crime", cards: [...new Map([...byGenre("Drama"), ...byGenre("Crime")].map((card) => [card.key, card])).values()] },
  ];
}
