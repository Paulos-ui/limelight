import { describe, expect, it, vi } from "vitest";
import { explorer } from "@/lib/campaign";
import { canForward } from "@/lib/cluster";
import { waitForConfirmation } from "@/lib/confirm";
import { experimentCurve, filmCurve } from "@/lib/curve";
import { friendlyError } from "@/lib/errors";
import { finishState, launchDesk } from "@/lib/launch-desk";

describe("the experiment's terms", () => {
  it("pays nobody and locks all the liquidity", () => {
    const curve = experimentCurve(0.1);
    expect(curve.migrationFee).toMatchObject({ feePercentage: 0, creatorFeePercentage: 0 });
    expect(curve.partnerPermanentLockedLiquidityPercentage).toBe(100);
    expect(curve.migrationQuoteThreshold.toString()).toBe("100000000");
  });
  it("leaves the films paying 80% to the restoration", () => expect(filmCurve(1).migrationFee.feePercentage).toBe(80));
});

describe("the mainnet route", () => {
  it("forwards only the calls a purchase needs", () => {
    expect(canForward({ method: "getLatestBlockhash" })).toBe(true);
    expect(canForward({ method: "getProgramAccounts" })).toBe(false);
    expect(canForward([{ method: "getLatestBlockhash" }])).toBe(false);
    expect(canForward(null)).toBe(false);
  });
  it("links and errors name the right network", () => {
    expect(explorer("tx", "a", "mainnet")).toBe("https://explorer.solana.com/tx/a");
    expect(explorer("tx", "a")).toContain("cluster=devnet");
    expect(friendlyError(new Error("insufficient funds"), "mainnet")).not.toContain("faucet");
  });
});

describe("waiting for a transaction", () => {
  const now = () => Promise.resolve();
  const node = (statuses: unknown[], height = 1) => ({
    getSignatureStatuses: vi.fn(async () => ({ context: { slot: 1 }, value: [statuses.length > 1 ? statuses.shift() : statuses[0]] })) as never,
    getBlockHeight: vi.fn(async () => height) as never,
  });
  it("returns once confirmed", async () => {
    await expect(waitForConfirmation(node([null, { err: null, confirmationStatus: "confirmed" }]), "a", 5, now)).resolves.toBeUndefined();
  });
  it("fails clearly when the chain rejects it or it expires", async () => {
    await expect(waitForConfirmation(node([{ err: { x: 1 } }]), "a", 5, now)).rejects.toThrow("did not move");
    await expect(waitForConfirmation(node([null], 9), "a", 5, now)).rejects.toThrow("block height exceeded");
  });
});

describe("the launch desk", () => {
  it("stays shut on the live site and needs mainnet to be asked for", () => {
    expect(launchDesk({})).toBeNull();
    expect(launchDesk({ LAUNCH_DESK: "on", LAUNCH_CLUSTER: "mainnet", VERCEL: "1" })).toBeNull();
    expect(launchDesk({ LAUNCH_DESK: "on" })).toBe("devnet");
    expect(launchDesk({ LAUNCH_DESK: "on", LAUNCH_CLUSTER: "mainnet" })).toBe("mainnet");
  });
});

describe("finishing the pool", () => {
  it("waits for the target, then allows one finish", () => {
    expect(finishState(99_999_999n, 100_000_000n, false)).toBe("waiting");
    expect(finishState(100_000_000n, 100_000_000n, false)).toBe("ready");
    expect(finishState(100_000_001n, 100_000_000n, true)).toBe("done");
  });
});
