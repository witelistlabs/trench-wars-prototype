import {
  blackBoxConfig,
  packageConfig,
  type MarketEvent,
  type PackageId,
} from "@/config/packages";

export interface PackageFirmState {
  capital: number;
  score: number;
  shieldUntil: number | null;
  activePackage: PackageId | null;
  blackBoxStake: number;
}

export type PackageResult<T> = ({ ok: true } & T) | { ok: false; error: string };

export function subscribePackage(
  firm: PackageFirmState,
  packageId: PackageId,
): PackageResult<{ firm: PackageFirmState }> {
  const spec = packageConfig[packageId];
  if (!spec) return { ok: false, error: "Unknown quant package" };
  if (firm.activePackage === packageId) return { ok: false, error: "Package already active" };
  if (firm.capital < spec.cost) return { ok: false, error: "Insufficient capital" };
  return {
    ok: true,
    firm: { ...firm, capital: firm.capital - spec.cost, activePackage: packageId },
  };
}

export function getPackageIncomeMultiplier(
  activePackage: PackageId | null,
  marketEvent: MarketEvent,
): number {
  if (!activePackage) return 1;
  const spec = packageConfig[activePackage];
  if (spec.stallsOnLiquidityCrisis && marketEvent === "liquidityCrisis") return 0;
  return spec.incomeMult + (marketEvent === "bull" ? spec.bullBonus : 0);
}

export function getPackageRaidLossMultiplier(activePackage: PackageId | null): number {
  if (!activePackage) return 1;
  return packageConfig[activePackage].raidLossMult;
}

export function enterBlackBox(
  firm: PackageFirmState,
  stake: number,
): PackageResult<{ firm: PackageFirmState }> {
  if (!Number.isFinite(stake) || stake <= 0) return { ok: false, error: "Invalid stake" };
  if (firm.score < blackBoxConfig.minScore) return { ok: false, error: "Score too low for Black Box" };
  if (firm.blackBoxStake > 0) return { ok: false, error: "Black Box position already open" };
  const minStake = Math.floor(firm.capital * blackBoxConfig.minStakePct);
  const maxStake = Math.floor(firm.capital * blackBoxConfig.maxStakePct);
  if (stake < minStake || stake > maxStake) {
    return { ok: false, error: "Stake outside allowed capital bounds" };
  }
  return {
    ok: true,
    firm: { ...firm, capital: firm.capital - stake, blackBoxStake: stake },
  };
}

export function tickBlackBox(
  firm: PackageFirmState,
  rng: () => number = Math.random,
): { firm: PackageFirmState; blewUp: boolean; delta: number } {
  if (firm.blackBoxStake <= 0) return { firm, blewUp: false, delta: 0 };
  if (rng() < blackBoxConfig.blowUpChancePerTick) {
    const loss = Math.floor(firm.blackBoxStake * blackBoxConfig.blowUpLossPct);
    const remaining = firm.blackBoxStake - loss;
    return {
      firm: { ...firm, capital: firm.capital + remaining, blackBoxStake: 0, shieldUntil: null },
      blewUp: true,
      delta: -loss,
    };
  }
  const gain = Math.floor(firm.blackBoxStake * blackBoxConfig.returnPerTick);
  return {
    firm: { ...firm, blackBoxStake: firm.blackBoxStake + gain },
    blewUp: false,
    delta: gain,
  };
}

export function exitBlackBox(firm: PackageFirmState): PackageResult<{ firm: PackageFirmState }> {
  if (firm.blackBoxStake <= 0) return { ok: false, error: "No active Black Box position" };
  return {
    ok: true,
    firm: { ...firm, capital: firm.capital + firm.blackBoxStake, blackBoxStake: 0 },
  };
}
