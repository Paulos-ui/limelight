import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignApp } from "@/components/campaign-app";
import { EXPERIMENT, FILMS, findFilm } from "@/lib/films";
import { readLaunch } from "@/lib/launch";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...FILMS, EXPERIMENT].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = findFilm((await params).slug);
  return film ? { title: `${film.title} (${film.year})`, description: film.found } : {};
}

export default async function Page({ params }: Props) {
  const film = findFilm((await params).slug);
  if (!film || !readLaunch(film.record)) notFound();
  return <CampaignApp slug={film.slug} />;
}
