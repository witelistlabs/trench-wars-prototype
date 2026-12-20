import { config } from "@/config/game";
import { advance, attackPower, defencePower, score } from "./firm";
import type { Firm, RaidLog, Result, ScoutReport, UnitType } from "./types";

const MINUTE = 60_000;

function fail(error: string) {
  return { ok: false as const, error };
}

export function recruit(firm: Firm, unit: UnitType, quantity: number, now: number): Result<{ firm: Firm }> {
  const f = advance(firm, now);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > config.recruit.maxBatch) {
    return fail("Invalid quantity");
  }
  const cost = config.units[unit].cost * quantity;
  if (f.turns < config.recruit.turnCost) return fail("Not enough turns");
  if (f.capital < cost) return fail("Not enough capital");
  return {
    ok: true,
    firm: {
      ...f,
      capital: f.capital - cost,
      turns: f.turns - config.recruit.turnCost,
      staff: { ...f.staff, [unit]: f.staff[unit] + quantity },
    },
  };
}

export function coffee(firm: Firm, now: number): Result<{ firm: Firm }> {
  const f = advance(firm, now);
  const c = config.morale.coffee;
  if (f.turns < c.turnCost) return fail("Not enough turns");
  if (f.capital < c.cost) return fail("Not enough capital");
  return {
    ok: true,
    firm: {
      ...f,
      capital: f.capital - c.cost,
      turns: f.turns - c.turnCost,
      morale: Math.min(config.morale.max, f.morale + c.gain),
    },
  };
}

export function scout(firm: Firm, target: Firm, now: number): Result<{ firm: Firm; report: ScoutReport }> {
  const f = advance(firm, now);
  const t = advance(target, now);
  if (f.id === t.id) return fail("Cannot scout your own firm");
  if (f.staff.seniorAnalyst < 1) return fail("Scouting needs a senior analyst");
  if (f.turns < config.scout.turnCost) return fail("Not enough turns");
  const def = defencePower(t);
  const m = config.scout.defenceMargin;
  return {
    ok: true,
    firm: { ...f, turns: f.turns - config.scout.turnCost },
    report: {
      capital: Math.round(t.capital / config.scout.capitalRounding) * config.scout.capitalRounding,
      defenceLow: Math.round(def * (1 - m)),
      defenceHigh: Math.round(def * (1 + m)),
      score: score(t),
      shielded: t.shieldUntil !== null && t.shieldUntil > now,
    },
  };
}

function loseTraders(firm: Firm, pct: number): number {
  return Math.min(firm.staff.juniorTrader, Math.ceil(firm.staff.juniorTrader * pct));
}

export function raid(
  attacker: Firm,
  defender: Firm,
  now: number,
  rng: () => number = Math.random,
): Result<{ attacker: Firm; defender: Firm; log: RaidLog }> {
  const r = config.raid;
  const a = advance(attacker, now);
  const d = advance(defender, now);

  if (a.id === d.id) return fail("Cannot raid your own firm");
  if (a.turns < r.turnCost) return fail("Not enough turns");
  if (d.shieldUntil !== null && d.shieldUntil > now) return fail("Target is shielded");
  if (Math.abs(score(d) - score(a)) > score(a) * r.bandPct) return fail("Target is outside your score band");
  const last = a.lastRaided[d.id];
  if (last !== undefined && last + r.cooldownMinutes * MINUTE > now) return fail("Target is on cooldown");

  const roll = r.randomMin + rng() * (r.randomMax - r.randomMin);
  const atk = attackPower(a) * roll;
  const def = defencePower(d);
  const won = atk > def;

  const na: Firm = {
    ...a,
    staff: { ...a.staff },
    turns: a.turns - r.turnCost,
    shieldUntil: null,
    lastRaided: { ...a.lastRaided, [d.id]: now },
  };
  const nd: Firm = { ...d, staff: { ...d.staff } };
  let loot = 0;
  let attackerTradersLost = 0;
  let defenderTradersLost = 0;

  if (won) {
    const reduction = Math.min(r.riskReductionMax, d.staff.riskManager * r.riskReductionPer);
    loot = Math.floor(Math.min(d.capital * r.lootPct * (1 - reduction), a.capital * r.lootCapPct));
    defenderTradersLost = loseTraders(d, r.traderLossPct * (1 - reduction));
    na.capital += loot;
    nd.capital -= loot;
    nd.staff.juniorTrader -= defenderTradersLost;
    nd.morale = Math.max(0, nd.morale - config.morale.lossPenalty);
  } else {
    attackerTradersLost = loseTraders(a, r.traderLossPct);
    na.staff.juniorTrader -= attackerTradersLost;
    na.morale = Math.max(0, na.morale - config.morale.lossPenalty);
  }

  return {
    ok: true,
    attacker: na,
    defender: nd,
    log: {
      won,
      attackPower: Math.round(atk * 10) / 10,
      defencePower: Math.round(def * 10) / 10,
      loot,
      attackerTradersLost,
      defenderTradersLost,
    },
  };
}
