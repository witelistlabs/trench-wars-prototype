export type PackageId = "leveragedMomentum" | "highFrequencyArb" | "darkPool";
export type MarketEvent = "neutral" | "bull" | "liquidityCrisis" | "cryptoCrash";

export interface QuantPackageSpec {
  id: PackageId;
  cost: number;
  incomeMult: number;
  bullBonus: number;
  raidLossMult: number;
  stallsOnLiquidityCrisis: boolean;
  hidesTreasuryFromScout: boolean;
  regulatorHeatPerTick: number;
}

export const packageConfig: Record<PackageId, QuantPackageSpec> = {
  leveragedMomentum: {
    id: "leveragedMomentum",
    cost: 200,
    incomeMult: 1.35,
    bullBonus: 0.25,
    raidLossMult: 2.0,
    stallsOnLiquidityCrisis: false,
    hidesTreasuryFromScout: false,
    regulatorHeatPerTick: 0,
  },
  highFrequencyArb: {
    id: "highFrequencyArb",
    cost: 250,
    incomeMult: 1.25,
    bullBonus: 0,
    raidLossMult: 1.0,
    stallsOnLiquidityCrisis: true,
    hidesTreasuryFromScout: false,
    regulatorHeatPerTick: 0,
  },
  darkPool: {
    id: "darkPool",
    cost: 300,
    incomeMult: 1.05,
    bullBonus: 0,
    raidLossMult: 1.0,
    stallsOnLiquidityCrisis: false,
    hidesTreasuryFromScout: true,
    regulatorHeatPerTick: 0.5,
  },
};

export const blackBoxConfig = {
  minScore: 3000,
  minStakePct: 0.1,
  maxStakePct: 0.5,
  returnPerTick: 0.015,
  blowUpChancePerTick: 0.008,
  blowUpLossPct: 0.6,
} as const;
