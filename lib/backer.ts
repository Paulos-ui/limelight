import "server-only";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { CAMPAIGN } from "./campaign";
import { connectionFor } from "./connection";
import { readCredit } from "./credits";
import { FILMS, REELS, SAVED_FILM } from "./films";
import { type Launch, readLaunch } from "./launch";
import type { BackedFilm, Backer, BackerTrade } from "./types";
import { readTrade } from "./verify";

const MAX_TRADES = 20;
/** Confirmed trades never change, so each is read once per server instance. */
const seen = new Map<string, BackerTrade | null>();

export function parseAddress(text: string): PublicKey | null {
  try {
    return new PublicKey(text);
  } catch {
    return null;
  }
}

type FilmFacts = Pick<BackedFilm, "title" | "year" | "symbol" | "targetSol">;

/** Everything a profile shows, across every film that has launched. */
export async function readBacker(owner: PublicKey): Promise<Backer> {
  const films = [
    ...[...FILMS, ...REELS].map((film) => ({ record: film.record, title: film.title, year: film.year, symbol: film.tokenSymbol, targetSol: film.targetSol })),
    { record: "rescue.json", title: SAVED_FILM.title, year: SAVED_FILM.year, symbol: SAVED_FILM.tokenSymbol, targetSol: SAVED_FILM.targetSol },
  ];
  const read = await Promise.all(
    films.map(({ record, ...facts }) => {
      const launch = readLaunch(record);
      return launch ? readFilm(launch, owner, facts) : null;
    }),
  );
  const backed = read.filter((film): film is BackedFilm => film !== null && film.trades.length > 0);
  const named = backed.flatMap((film) => film.trades).filter((trade) => trade.name);
  named.sort((a, b) => (b.time ?? 0) - (a.time ?? 0));
  return { address: owner.toBase58(), name: named[0]?.name ?? null, films: backed };
}

/** One film's trades, read from the wallet's token account for it. */
async function readFilm(launch: Launch, owner: PublicKey, facts: FilmFacts): Promise<BackedFilm> {
  const connection = connectionFor(launch.cluster);
  const address = owner.toBase58();
  const account = getAssociatedTokenAddressSync(new PublicKey(launch.mint), owner, true);
  const [info, signatures] = await Promise.all([
    connection.getParsedAccountInfo(account),
    connection.getSignaturesForAddress(account, { limit: MAX_TRADES + 1 }),
  ]);
  const listed = signatures.slice(0, MAX_TRADES).filter((s) => !s.err);
  await Promise.all(
    listed
      .filter((s) => !seen.has(`${address}:${s.signature}`))
      .map(async (s) => {
        const tx = await connection.getParsedTransaction(s.signature, {
          commitment: "confirmed",
          maxSupportedTransactionVersion: 0,
        });
        if (!tx) return;
        const trade = readTrade(tx, launch.mint, address);
        seen.set(
          `${address}:${s.signature}`,
          trade && {
            signature: s.signature,
            time: s.blockTime ?? null,
            sol: Number(trade.lamports) / LAMPORTS_PER_SOL,
            tokens: Number(trade.units) / 10 ** CAMPAIGN.decimals,
            name: trade.units > 0n ? readCredit(s.memo) : null,
          },
        );
      }),
  );
  const trades = listed.map((s) => seen.get(`${address}:${s.signature}`)).filter((t): t is BackerTrade => Boolean(t));
  const data = info.value?.data;
  const tokens = data && "parsed" in data ? Number(data.parsed.info.tokenAmount.uiAmountString) : 0;
  return {
    ...facts,
    cluster: launch.cluster,
    tokens,
    netSol: trades.reduce((sum, t) => sum + t.sol, 0),
    trades,
    more: signatures.length > MAX_TRADES,
  };
}
