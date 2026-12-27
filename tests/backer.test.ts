import type { ParsedTransactionWithMeta } from "@solana/web3.js";
import { describe, expect, it } from "vitest";
import { frameLabel, framesWorth, shortAddress } from "@/lib/format";
import { readTrade } from "@/lib/verify";

const SOL = "So11111111111111111111111111111111111111112";
type Row = [owner: string, mint: string, before: string, after: string];

function tx(signer: string, rows: Row[], err: unknown = null) {
  const side = (i: 2 | 3) => rows.map((r) => ({ owner: r[0], mint: r[1], uiTokenAmount: { amount: r[i] } }));
  return {
    meta: { err, preTokenBalances: side(2), postTokenBalances: side(3) },
    transaction: { message: { accountKeys: [{ signer: true, pubkey: { toBase58: () => signer } }] } },
  } as unknown as ParsedTransactionWithMeta;
}

describe("reading a backer's trades", () => {
  it("reads a purchase and a sale", () => {
    expect(readTrade(tx("ada", [["ada", "film", "0", "500"], ["pool", SOL, "10", "160"]]), "film", "ada")).toEqual({ lamports: 150n, units: 500n });
    expect(readTrade(tx("ada", [["ada", "film", "500", "0"], ["pool", SOL, "160", "20"]]), "film", "ada")).toEqual({ lamports: -140n, units: -500n });
  });
  it("ignores tokens sent as a present, other people's trades and failures", () => {
    expect(readTrade(tx("ada", [["ada", "film", "500", "0"], ["bob", "film", "0", "500"]]), "film", "ada")).toBeNull();
    const buy: Row[] = [["ada", "film", "0", "500"], ["pool", SOL, "0", "150"]];
    expect(readTrade(tx("ada", buy), "film", "bob")).toBeNull();
    expect(readTrade(tx("ada", buy, { custom: 1 }), "film", "ada")).toBeNull();
    expect(readTrade(null, "film", "ada")).toBeNull();
  });
});

describe("profile numbers", () => {
  it("counts frames without rounding up", () => {
    expect(framesWorth(0.125, 1, 8)).toBe(1);
    expect(framesWorth(0.1499, 1, 8)).toBe(1.1);
    expect(framesWorth(-0.2, 1, 8)).toBe(0);
    expect(framesWorth(5, 1, 8)).toBe(8);
  });
  it("says how much of the film an amount covers", () => {
    expect([0.3, 1, 1.9].map(frameLabel)).toEqual(["about 0.3 of a frame", "about 1 frame", "about 1.9 frames"]);
  });
  it("shortens an address", () => expect(shortAddress("3LZ5nxXNjS59tqrXWRpyy7fJ5TrqrRBBaFFafVNhEffu")).toBe("3LZ5…Effu"));
});
