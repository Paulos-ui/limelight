import { describe, expect, it } from "vitest";
import { filmCurve } from "@/lib/curve";
import { CAMPAIGN } from "@/lib/campaign";
import { toUnits } from "@/lib/trade";

describe("amount entry", () => {
  it("converts exactly", () => {
    expect(toUnits("0.05", 9)?.toString()).toBe("50000000");
    expect(toUnits(".1", 9)?.toString()).toBe("100000000");
    expect(toUnits("12", 6)?.toString()).toBe("12000000");
  });
  it("rejects anything that is not a positive amount", () => {
    for (const bad of ["", ".", "0", "-1", "1e3", "abc", "0.0000000001"]) expect(toUnits(bad, 9)).toBeNull();
  });
});

describe("film curve", () => {
  const config = filmCurve();
  it("completes at the campaign target and pays the restoration share", () => {
    expect(config.migrationQuoteThreshold.toString()).toBe(String(CAMPAIGN.targetSol * 1e9));
    expect(config.migrationFee.feePercentage).toBe(CAMPAIGN.restorationPercent);
    expect(config.migrationFee.creatorFeePercentage).toBe(0);
  });
});
