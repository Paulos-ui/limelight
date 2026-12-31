import { NATIVE_MINT } from "@solana/spl-token";
import { PublicKey } from "@solana/web3.js";
import { describe, expect, it } from "vitest";
import { direction, inDecimals, outDecimals } from "@/lib/amm";

const TOKEN = new PublicKey("2JXPZMoCTGnHEe4rRHiCvTUbGPVEktH5kbR2a76qSdYB");

describe("trading on the locked pool", () => {
  it("pays SOL in to buy and gets SOL back to sell", () => {
    expect(direction("buy", TOKEN)).toEqual({ input: NATIVE_MINT, output: TOKEN });
    expect(direction("sell", TOKEN)).toEqual({ input: TOKEN, output: NATIVE_MINT });
  });

  it("counts each side in its own decimals", () => {
    expect([inDecimals("buy", 6), outDecimals("buy", 6)]).toEqual([9, 6]);
    expect([inDecimals("sell", 6), outDecimals("sell", 6)]).toEqual([6, 9]);
  });
});
