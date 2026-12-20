import { config } from "@/config/game";
import type { Firm, Staff, UnitType } from "./types";

export const unitTypes = Object.keys(config.units) as UnitType[];

export function createFirm(id: string, now: number): Firm {
  return {
    id,
    capital: config.start.capital,
    staff: { ...config.start.staff },
    morale: config.start.morale,
    turns: config.turns.cap,
    updatedAt: now,
    shieldUntil: now + config.start.shieldHours * 3_600_000,
    lastRaided: {},
  };
}

export function staffCount(staff: Staff): number {
  return unitTypes.reduce((n, u) => n + staff[u], 0);
}

export function moraleFactor(morale: number): number {
  return morale < config.morale.penaltyBelow ? Math.max(morale, 0) / config.morale.max : 1;
}

export function score(firm: Firm): number {
  return Math.round(firm.capital + config.score.staffWeight * staffCount(firm.staff));
}

export function attackPower(firm: Firm): number {
  const raw = unitTypes.reduce((n, u) => n + firm.staff[u] * config.units[u].attack, 0);
  return raw * moraleFactor(firm.morale);
}

export function defencePower(firm: Firm): number {
  const raw = unitTypes.reduce((n, u) => n + firm.staff[u] * config.units[u].defence, 0);
  return raw * moraleFactor(firm.morale);
}

export function advance(firm: Firm, now: number): Firm {
  const interval = config.turns.refillIntervalSeconds * 1000;
  const elapsedTicks = Math.floor((now - firm.updatedAt) / interval);
  if (elapsedTicks <= 0) return firm;

  const f: Firm = { ...firm, staff: { ...firm.staff } };
  const ticks = Math.min(elapsedTicks, config.turns.maxOfflineTicks);

  for (let i = 0; i < ticks; i++) {
    const income = unitTypes.reduce((n, u) => n + f.staff[u] * config.units[u].income, 0);
    f.capital += Math.floor(income * moraleFactor(f.morale));
    f.turns = Math.min(config.turns.cap, f.turns + config.turns.refillAmount);
    f.morale = Math.max(0, f.morale - config.morale.decayPerTick);
    if (f.morale < config.morale.quitBelow) {
      for (const u of unitTypes) {
        f.staff[u] = Math.max(0, f.staff[u] - Math.ceil(f.staff[u] * config.morale.quitRate));
      }
    }
  }

  f.updatedAt = firm.updatedAt + elapsedTicks * interval;
  return f;
}
