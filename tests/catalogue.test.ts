import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARCHIVE, findArchiveFilm, homeRows, streamUrl } from "@/lib/catalogue";

describe("the film catalogue", () => {
  it("has a preview and a poster on disk for every film", () => {
    for (const film of ARCHIVE) {
      expect(existsSync(`public${film.preview.src}`), film.preview.src).toBe(true);
      expect(existsSync(`public${film.preview.poster}`), film.preview.poster).toBe(true);
    }
  });

  it("streams each film from Wikimedia Commons", () => {
    for (const film of ARCHIVE) expect(streamUrl(film)).toMatch(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/transcoded\/.+\.vp9\.webm$/);
  });

  it("fills every row and never lists a film twice in one row", () => {
    for (const row of homeRows(["test-reel", "reel-two"])) {
      expect(row.cards.length, row.title).toBeGreaterThan(0);
      expect(new Set(row.cards.map((card) => card.key)).size, row.title).toBe(row.cards.length);
    }
  });

  it("only shows each real-money experiment once it is launched", () => {
    const saving = (live: string[]) => homeRows(live)[0]!.cards.map((card) => card.key);
    expect(saving([])).not.toContain("test-reel");
    expect(saving(["test-reel"])).toContain("test-reel");
    expect(saving(["test-reel"])).not.toContain("reel-two");
    expect(saving(["test-reel", "reel-two"])).toContain("reel-two");
  });

  it("finds films by their address", () => {
    expect(findArchiveFilm("nosferatu")?.year).toBe(1922);
    expect(findArchiveFilm("missing")).toBeNull();
  });
});
