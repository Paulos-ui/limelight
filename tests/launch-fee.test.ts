import { BaseFeeMode } from "@meteora-ag/dynamic-bonding-curve-sdk";
import { describe, expect, it } from "vitest";
import { experimentCurve } from "@/lib/curve";
import { EXPERIMENT, findFilm, findReel, launchFeeBps, REELS, SECOND_REEL } from "@/lib/films";

const fee = SECOND_REEL.launchFee!;

describe("Reel Two's falling launch fee", () => {
  it("charges half at launch and 1% once the 10 minutes are up", () => {
    expect(launchFeeBps(fee, 0)).toBe(5000);
    expect(launchFeeBps(fee, 2)).toBe(5000);
    expect(launchFeeBps(fee, 600)).toBe(100);
    expect(launchFeeBps(fee, 86_400)).toBe(100);
  });

  it("only ever falls", () => {
    let last = Infinity;
    for (let t = 0; t <= 660; t += 15) {
      const now = launchFeeBps(fee, t);
      expect(now).toBeLessThanOrEqual(last);
      last = now;
    }
    expect(launchFeeBps(fee, 300)).toBeLessThan(1000);
  });

  it("builds an exponential fee schedule on chain, and keeps The Test Reel's flat fee", () => {
    const guarded = experimentCurve(SECOND_REEL.targetSol, fee);
    expect(guarded.poolFees.baseFee.baseFeeMode).toBe(BaseFeeMode.FeeSchedulerExponential);
    expect(guarded.poolFees.baseFee.firstFactor).toBe(fee.periods);
    expect(guarded.poolFees.baseFee.cliffFeeNumerator.toString()).toBe(String(fee.startBps * 100_000));
    const flat = experimentCurve(EXPERIMENT.targetSol);
    expect(flat.poolFees.baseFee.baseFeeMode).toBe(BaseFeeMode.FeeSchedulerLinear);
    expect(flat.poolFees.baseFee.cliffFeeNumerator.toString()).toBe(String(25 * 100_000));
  });

  it("raises a 1 SOL target, ten times The Test Reel's", () => {
    expect(SECOND_REEL.targetSol).toBe(1);
    expect(experimentCurve(1).migrationQuoteThreshold.toString()).toBe("1000000000");
  });

  it("is found as a reel and as a film, with its own record", () => {
    expect(findReel("reel-two")).toBe(SECOND_REEL);
    expect(findFilm("reel-two")).toBe(SECOND_REEL);
    expect(new Set(REELS.map((reel) => reel.record)).size).toBe(REELS.length);
  });
});
