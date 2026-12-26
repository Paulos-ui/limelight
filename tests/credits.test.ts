import { Keypair } from "@solana/web3.js";
import { describe, expect, it } from "vitest";
import { cleanName, creditInstruction, NAME_LIMIT, readCredit } from "@/lib/credits";

describe("credit names", () => {
  it("keeps names from different scripts", () => {
    expect(cleanName("  Adébáyò   O’Neil ")).toBe("Adébáyò O’Neil");
    expect(cleanName("黒澤 明")).toBe("黒澤 明");
  });
  it("drops markup and control characters, and limits length", () => {
    expect(cleanName("<b>Ada</b>\n")).toBe("bAdab");
    expect(Array.from(cleanName("x".repeat(90)))).toHaveLength(NAME_LIMIT);
  });
  it("round-trips through the memo an RPC node returns", () => {
    const ix = creditInstruction("Ada Lovelace", Keypair.generate().publicKey);
    expect(ix).not.toBeNull();
    const text = ix!.data.toString("utf8");
    expect(readCredit(`[${ix!.data.length}] ${text}`)).toBe("Ada Lovelace");
  });
  it("ignores empty names and unrelated memos", () => {
    expect(creditInstruction(" <> ", Keypair.generate().publicKey)).toBeNull();
    expect(readCredit("[5] hello")).toBeNull();
    expect(readCredit(null)).toBeNull();
  });
});
