import { NextResponse } from "next/server";
import { FILMS, findFilm } from "@/lib/films";
import { readLaunch } from "@/lib/launch";
import { readCampaign } from "@/lib/state";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("film");
  const film = slug ? findFilm(slug) : FILMS[0]!;
  const launch = film && readLaunch(film.record);
  if (!launch) return NextResponse.json({ error: "not-launched" }, { status: 404 });
  try {
    return NextResponse.json(await readCampaign(launch), {
      headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30" },
    });
  } catch (error) {
    console.error("Campaign read failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "devnet-unavailable" }, { status: 502 });
  }
}
