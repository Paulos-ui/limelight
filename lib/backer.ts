import "server-only";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { CAMPAIGN } from "./campaign";
import { connection } from "./connection";
import { readCredit } from "./credits";
import type { Launch } from "./launch";
import type { Backer, BackerTrade } from "./types";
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

/** Everything a profile shows, read from the wallet's token account for this film. */
export async function readBacker(launch: Launch, owner: PublicKey): Promise<Backer> {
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
    address,
    name: trades.find((t) => t.name)?.name ?? null,
    tokens,
    netSol: trades.reduce((sum, t) => sum + t.sol, 0),
    targetSol: CAMPAIGN.targetSol,
    trades,
    more: signatures.length > MAX_TRADES,
  };
}
