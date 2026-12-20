import { config } from "@/config/game";
import type { Firm, Staff, UnitType } from "./types";

export const unitTypes = Object.keys(config.units) as UnitType[];
export function isUnitType(value: unknown): value is UnitType {
  return typeof value === "string" && Object.hasOwn(config.units, value);
}
export function createFirm(id: string, now: number): Firm {
  return {
    id, capital: config.start.capital, staff: { ...config.start.staff },
    morale: config.start.morale, turns: config.turns.cap, updatedAt: now,
    shieldUntil: now + config.start.shieldHours * 3_600_000,
    lastRaided: {}, traderLossCarry: 0,
  };
}
export function staffCount(staff: Staff): number {
  return unitTypes.reduce((n, u) => n + staff[u], 0);
}
export function moraleFactor(morale: number): number {
  return Math.min(1, Math.max(0, morale) / config.morale.penaltyBelow);
}
/** Treasury plus staff at recruitment cost: hiring does not lower score. */
export function score(firm: Firm): number {
  return Math.round(firm.capital + unitTypes.reduce((n, u) => n + firm.staff[u] * config.units[u].cost, 0));
}
/** Morale affects production only in this prototype, not combat. */
export function attackPower(firm: Firm): number {
  return unitTypes.reduce((n, u) => n + firm.staff[u] * config.units[u].attack, 0);
}
export function defencePower(firm: Firm): number {
  return unitTypes.reduce((n, u) => n + firm.staff[u] * config.units[u].defence, 0);
}
export function advance(firm: Firm, now: number): Firm {
  if (!Number.isFinite(now)) throw new Error("Invalid timestamp");
  const interval = config.turns.refillIntervalSeconds * 1000;
  const elapsedTicks = Math.floor((now - firm.updatedAt) / interval);
  if (elapsedTicks <= 0) return firm;
  const f: Firm = { ...firm, staff: { ...firm.staff } };
  const ticks = Math.min(elapsedTicks, config.turns.maxOfflineTicks);
  for (let i = 0; i < ticks; i++) {
    const income = unitTypes.reduce((n, u) => n + f.staff[u] * config.units[u].income, 0);
    // Income is per generated turn and continues when the turn bank is full.
    f.capital += Math.floor(Math.round(income * config.turns.refillAmount * moraleFactor(f.morale) * 1e6) / 1e6);
    f.turns = Math.min(config.turns.cap, f.turns + config.turns.refillAmount);
    f.morale = Math.max(0, Math.round((f.morale - config.morale.decayPerTick) * 1000) / 1000);
  }
  // Excess absence beyond the catch-up cap is discarded, not claimable again.
  f.updatedAt = firm.updatedAt + elapsedTicks * interval;
  return f;
}
