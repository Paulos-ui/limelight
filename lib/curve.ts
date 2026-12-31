import {
  ActivationType,
  BaseFeeMode,
  buildCurve,
  CollectFeeMode,
  DammV2BaseFeeMode,
  DammV2DynamicFeeMode,
  MigratedCollectFeeMode,
  MigrationFeeOption,
  MigrationOption,
  TokenAuthorityOption,
  TokenDecimal,
  TokenType,
} from "@meteora-ag/dynamic-bonding-curve-sdk";
import { CAMPAIGN } from "./campaign";
import type { LaunchFee } from "./films";

type Terms = {
  targetSol: number;
  feeBps: number;
  /** Share of the raise paid out when the target is met. */
  payoutPercent: number;
  /** Share of the tokens kept back for the permanent pool. */
  poolTokensPercent: number;
  authority: TokenAuthorityOption;
  /** A falling launch fee. Without it the fee stays at feeBps. */
  launchFee?: LaunchFee;
};

/** The DBC config for one film. The migration fee is what pays the restoration. */
export function filmCurve(targetSol: number = CAMPAIGN.targetSol) {
  return curveFor({
    targetSol,
    feeBps: CAMPAIGN.tradingFeeBps,
    payoutPercent: CAMPAIGN.restorationPercent,
    poolTokensPercent: 10,
    // The creator keeps metadata rights so the token page can point at the live site after it is deployed.
    authority: TokenAuthorityOption.CreatorUpdateAuthority,
  });
}

/** The experiment pays nobody. Everything raised is locked in its permanent pool, and its token can't be changed later. */
export function experimentCurve(targetSol: number, launchFee?: LaunchFee) {
  return curveFor({ targetSol, feeBps: 25, payoutPercent: 0, poolTokensPercent: 40, authority: TokenAuthorityOption.Immutable, launchFee });
}

function curveFor({ targetSol, feeBps, payoutPercent, poolTokensPercent, authority, launchFee }: Terms) {
  return buildCurve({
    token: {
      tokenType: TokenType.SPLToken,
      tokenBaseDecimal: TokenDecimal.SIX,
      tokenQuoteDecimal: TokenDecimal.NINE,
      tokenAuthorityOption: authority,
      totalTokenSupply: CAMPAIGN.totalSupply,
      leftover: 0,
    },
    fee: {
      baseFeeParams: launchFee
        ? {
            baseFeeMode: BaseFeeMode.FeeSchedulerExponential,
            feeSchedulerParam: {
              startingFeeBps: launchFee.startBps,
              endingFeeBps: launchFee.endBps,
              numberOfPeriod: launchFee.periods,
              totalDuration: launchFee.seconds,
            },
          }
        : {
            baseFeeMode: BaseFeeMode.FeeSchedulerLinear,
            feeSchedulerParam: {
              startingFeeBps: feeBps,
              endingFeeBps: feeBps,
              numberOfPeriod: 0,
              totalDuration: 0,
            },
          },
      dynamicFeeEnabled: false,
      collectFeeMode: CollectFeeMode.QuoteToken,
      creatorTradingFeePercentage: 0,
      poolCreationFee: 0,
      enableFirstSwapWithMinFee: false,
    },
    migration: {
      migrationOption: MigrationOption.MET_DAMM_V2,
      migrationFeeOption: MigrationFeeOption.Customizable,
      migrationFee: { feePercentage: payoutPercent, creatorFeePercentage: 0 },
      migratedPoolFee: {
        collectFeeMode: MigratedCollectFeeMode.QuoteToken,
        dynamicFee: DammV2DynamicFeeMode.Disabled,
        poolFeeBps: feeBps,
        baseFeeMode: DammV2BaseFeeMode.FeeTimeSchedulerLinear,
      },
    },
    liquidityDistribution: {
      partnerLiquidityPercentage: 0,
      partnerPermanentLockedLiquidityPercentage: 100,
      creatorLiquidityPercentage: 0,
      creatorPermanentLockedLiquidityPercentage: 0,
    },
    lockedVesting: {
      totalLockedVestingAmount: 0,
      numberOfVestingPeriod: 0,
      cliffUnlockAmount: 0,
      totalVestingDuration: 0,
      cliffDurationFromMigrationTime: 0,
    },
    activationType: ActivationType.Timestamp,
    percentageSupplyOnMigration: poolTokensPercent,
    migrationQuoteThreshold: targetSol,
  });
}
