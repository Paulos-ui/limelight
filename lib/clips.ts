/** Short silent loops cut from the public domain copies on Wikimedia Commons. */
export type Clip = { src: string; poster: string; alt: string };

export const CLIPS = {
  evidence: { src: "/clips/evidence.mp4", poster: "/clips/evidence.jpg", alt: "A scene from The Evidence of the Film, 1913." },
  evidenceStreet: { src: "/clips/evidence-street.mp4", poster: "/clips/evidence-street.jpg", alt: "Another scene from The Evidence of the Film, 1913." },
  gates: { src: "/clips/gates.mp4", poster: "/clips/gates.jpg", alt: "A man and a woman in a white dress talk in Within Our Gates, 1920." },
  gatesSmile: { src: "/clips/gates-smile.mp4", poster: "/clips/gates-smile.jpg", alt: "A woman in a white dress smiles as a man sits beside her in Within Our Gates, 1920." },
  frankenstein: { src: "/clips/frankenstein.mp4", poster: "/clips/frankenstein.jpg", alt: "A scene from Frankenstein, 1910." },
} as const satisfies Record<string, Clip>;
