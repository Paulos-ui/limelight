import { describe, expect, it } from "vitest";
import { friendlyError } from "@/lib/errors";

describe("error messages", () => {
  it.each([
    ["User rejected the request.", /cancelled/],
    ["Transfer: insufficient lamports 5, need 10", /faucet\.solana\.com/],
    ["429 Too Many Requests", /busy/],
    ["TransactionExpiredBlockheightExceededError: block height exceeded", /history/],
    ["custom program error: ExceededSlippage", /price moved/],
    ["something odd", /devnet/],
  ])("explains %s", (raw, expected) => expect(friendlyError(new Error(raw))).toMatch(expected));
});
