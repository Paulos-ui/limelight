export type Still = { src: string; alt: string };

/** Eight stills in story order, from the public domain copy on Wikimedia Commons. */
export const STILLS = [
  { src: "/film/1.jpg", alt: "A messenger boy salutes a broker at his desk." },
  { src: "/film/2.jpg", alt: "A film crew sets up its camera across the street." },
  { src: "/film/3.jpg", alt: "The boy delivers his parcel at a client's door." },
  { src: "/film/4.jpg", alt: "The client finds the parcel is worthless and the police are called." },
  { src: "/film/5.jpg", alt: "The boy's sister hears the news by telephone." },
  { src: "/film/6.jpg", alt: "The sister examines film in the studio's cutting room." },
  { src: "/film/7.jpg", alt: "A strip of film shows the broker with the boy." },
  { src: "/film/8.jpg", alt: "The proof is projected on a cinema screen." },
] as const satisfies readonly Still[];

/** From the Library of Congress restoration, public domain on Wikimedia Commons. */
export const GATES_STILLS = [
  { src: "/film/within-our-gates/1.jpg", alt: "A woman in a white dress talks with a man in a parlour." },
  { src: "/film/within-our-gates/2.jpg", alt: "Friends talk around a table while a woman stands beside them." },
  { src: "/film/within-our-gates/3.jpg", alt: "A man at his desk holds up a copy of The Literary Digest." },
  { src: "/film/within-our-gates/4.jpg", alt: "A woman stands at a carved table in a grand hall as another walks in." },
  { src: "/film/within-our-gates/5.jpg", alt: "A preacher speaks from the pulpit to a full congregation." },
  { src: "/film/within-our-gates/6.jpg", alt: "A woman in a headscarf crosses a room with patterned wallpaper." },
  { src: "/film/within-our-gates/7.jpg", alt: "A woman outside a wooden house holds a small animal in her arms." },
  { src: "/film/within-our-gates/8.jpg", alt: "A woman sits under a tree, reading a small book." },
] as const satisfies readonly Still[];

/** A projectionist's countdown, drawn for the experiment. It is not from any film. */
export const TEST_STILLS: readonly Still[] = [8, 7, 6, 5, 4, 3, 2, 1].map((n, i) => ({
  src: `/film/test-reel/${i + 1}.jpg`,
  alt: `Countdown frame showing the number ${n}.`,
}));
