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
