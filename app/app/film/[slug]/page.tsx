import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignApp } from "@/components/campaign-app";
import { FILMS, findFilm, REELS } from "@/lib/films";
import { type DeskRecord, readLaunch } from "@/lib/launch";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...FILMS, ...REELS].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = findFilm((await params).slug);
  return film ? { title: `${film.title} (${film.year})`, description: film.found } : {};
}

export default async function Page({ params }: Props) {
  const film = findFilm((await params).slug);
  const record = film && (readLaunch(film.record) as DeskRecord | null);
  if (!film || !record) notFound();
  const { cluster, permanentPool, migrationSignature, finishedAt } = record;
  const finished = permanentPool && migrationSignature && finishedAt ? { cluster, permanentPool, migrationSignature, finishedAt } : null;
  return <CampaignApp slug={film.slug} finished={finished} launchedAt={record.launchedAt} />;
}
