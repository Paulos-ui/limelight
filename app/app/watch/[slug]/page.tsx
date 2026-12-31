import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchivePlayer } from "@/components/archive-player";
import { ARCHIVE, type ArchiveFilm, commonsPage, findArchiveFilm } from "@/lib/catalogue";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVE.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = findArchiveFilm((await params).slug);
  return film ? { title: `${film.title} (${film.year})`, description: film.line } : {};
}

const alike = (film: ArchiveFilm) => ARCHIVE.filter((other) => other.slug !== film.slug && other.genres.some((genre) => film.genres.includes(genre)));

export default async function Page({ params }: Props) {
  const film = findArchiveFilm((await params).slug);
  if (!film) notFound();
  const more = alike(film);
  return (
    <main id="main" className="room watch">
      <ArchivePlayer film={film} />
      <section className="watch-about">
        <div>
          <h1>{film.title}</h1>
          <p className="watch-meta">{film.year}, {film.maker}. {film.minutes} minutes, silent. {film.genres.join(" and ")}.</p>
          {film.story.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
        </div>
        <aside>
          <h2>Why you can watch it</h2>
          <p>It is in the public domain, and its survival is owed to: {film.keeper}.</p>
          <p>This copy streams from Wikimedia Commons. Limelight doesn&apos;t raise money for it, because it is already safe.</p>
          <p className="watch-links">
            <a href={commonsPage(film)} target="_blank" rel="noreferrer">The file on Wikimedia Commons</a>
            <a href={film.history} target="_blank" rel="noreferrer">Its history on Wikipedia</a>
          </p>
        </aside>
      </section>
      <section className="watch-next">
        <h2>Not every film was this lucky</h2>
        <p>Limelight is built to raise money for films like this, on Solana mainnet. See what is live now.</p>
        <Link className="primary" href="/app">See what is live</Link>
      </section>
      {more.length > 0 && (
        <section className="watch-more" aria-labelledby="more-title">
          <h2 id="more-title">More like this</h2>
          <ul>
            {more.map((other) => (
              <li key={other.slug}>
                <Link href={`/app/watch/${other.slug}`}>
                  <img src={other.preview.poster} alt="" loading="lazy" width={640} height={480} />
                  <span className="poster-title">{other.title}</span>
                  <span className="poster-meta">{other.year}, {other.maker}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
