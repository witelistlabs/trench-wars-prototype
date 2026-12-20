import { config } from "@/config/game";
import { advance, attackPower, defencePower, isUnitType, score } from "./firm";
import type { Firm, RaidLog, Result, ScoutReport } from "./types";

const MINUTE = 60_000;
function fail(error: string) { return { ok: false as const, error }; }

export function recruit(firm: Firm, unit: unknown, quantity: number, now: number): Result<{ firm: Firm }> {
  if (!isUnitType(unit)) return fail("Invalid unit");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > config.recruit.maxBatch) return fail("Invalid quantity");
  const f = advance(firm, now);
  const cost = config.units[unit].cost * quantity;
  if (f.turns < config.recruit.turnCost) return fail("Not enough turns");
  if (f.capital < cost) return fail("Not enough capital");
  return { ok: true, firm: { ...f, capital: f.capital - cost, turns: f.turns - config.recruit.turnCost, staff: { ...f.staff, [unit]: f.staff[unit] + quantity } } };
}
export function coffee(firm: Firm, now: number): Result<{ firm: Firm }> {
  const f = advance(firm, now);
  const c = config.morale.coffee;
  if (f.morale >= config.morale.max) return fail("Morale is already full");
  if (f.turns < c.turnCost) return fail("Not enough turns");
  if (f.capital < c.cost) return fail("Not enough capital");
  return { ok: true, firm: { ...f, capital: f.capital - c.cost, turns: f.turns - c.turnCost, morale: Math.min(config.morale.max, f.morale + c.gain) } };
}
/** Only a bankrupt floor without productive staff or traders can claim recovery. */
export function recover(firm: Firm, now: number): Result<{ firm: Firm }> {
  const f = advance(firm, now);
  if (f.capital >= config.recovery.capitalBelow || f.staff.juniorAnalyst > 0 || f.staff.seniorAnalyst > 0 || f.staff.juniorTrader > 0) return fail("Firm does not need emergency recovery");
  return { ok: true, firm: { ...f, morale: config.morale.max, traderLossCarry: 0, staff: { ...f.staff, juniorAnalyst: config.recovery.juniorAnalysts, juniorTrader: config.recovery.juniorTraders } } };
}
export function scout(firm: Firm, target: Firm, now: number): Result<{ firm: Firm; report: ScoutReport }> {
  const f = advance(firm, now);
  const t = advance(target, now);
  if (f.id === t.id) return fail("Cannot scout your own firm");
  if (f.staff.seniorAnalyst < 1) return fail("Scouting needs a senior analyst");
  if (f.turns < config.scout.turnCost) return fail("Not enough turns");
  const def = defencePower(t);
  const m = config.scout.defenceMargin;
  return { ok: true, firm: { ...f, turns: f.turns - config.scout.turnCost }, report: {
    capital: Math.round(t.capital / config.scout.capitalRounding) * config.scout.capitalRounding,
    defenceLow: Math.floor(def * (1 - m)), defenceHigh: Math.ceil(def * (1 + m)),
    score: score(t), shielded: t.shieldUntil !== null && t.shieldUntil > now,
  } };
}
/** Inputs must already be advanced to the same server timestamp. */
export function raidEligibility(attacker: Firm, defender: Firm, now: number): Result<Record<never, never>> {
  if (attacker.id === defender.id) return fail("Cannot raid your own firm");
  if (attacker.staff.juniorTrader < 1) return fail("Raiding needs a trader");
  if (attacker.turns < config.raid.turnCost) return fail("Not enough turns");
  if (defender.shieldUntil !== null && defender.shieldUntil > now) return fail("Target is shielded");
  if (Math.abs(score(defender) - score(attacker)) > score(attacker) * config.raid.bandPct) return fail("Target is outside your score band");
  const last = attacker.lastRaided[defender.id];
  if (last !== undefined && last + config.raid.cooldownMinutes * MINUTE > now) return fail("Target is on cooldown");
  return { ok: true };
}
/** Use this for opponent lists as well as final raid checks. */
export function canRaid(attacker: Firm, defender: Firm, now: number): Result<Record<never, never>> {
  return raidEligibility(advance(attacker, now), advance(defender, now), now);
}
function riskReduction(firm: Firm): number {
  return Math.min(config.raid.riskReductionMax, firm.staff.riskManager * config.raid.riskReductionPer);
}
function applyCasualties(firm: Firm): number {
  const expected = firm.staff.juniorTrader * config.raid.traderLossPct * (1 - riskReduction(firm)) + (firm.traderLossCarry ?? 0);
  const lost = Math.min(firm.staff.juniorTrader, Math.floor(expected + 1e-9));
  firm.staff.juniorTrader -= lost;
  firm.traderLossCarry = firm.staff.juniorTrader === 0 ? 0 : Math.max(0, Math.round((expected - lost) * 1e9) / 1e9);
  return lost;
}
export function raid(attacker: Firm, defender: Firm, now: number, rng: () => number = Math.random): Result<{ attacker: Firm; defender: Firm; log: RaidLog }> {
  const a = advance(attacker, now);
  const d = advance(defender, now);
  const eligible = raidEligibility(a, d, now);
  if (!eligible.ok) return eligible;
  const random = rng();
  if (!Number.isFinite(random) || random < 0 || random >= 1) return fail("Invalid random sample");
  const r = config.raid;
  const atk = attackPower(a) * (r.randomMin + random * (r.randomMax - r.randomMin));
  const def = defencePower(d);
  const won = atk > def;
  const na: Firm = { ...a, staff: { ...a.staff }, turns: a.turns - r.turnCost, shieldUntil: null, lastRaided: { ...a.lastRaided, [d.id]: now } };
  const nd: Firm = { ...d, staff: { ...d.staff } };
  let loot = 0;
  let attackerTradersLost = 0;
  let defenderTradersLost = 0;
  if (won) {
    // Risk managers reduce staff casualties on either side, not treasury loot.
    loot = Math.floor(Math.min(d.capital * r.lootPct, a.capital * r.lootCapPct));
    na.capital += loot;
    nd.capital -= loot;
    defenderTradersLost = applyCasualties(nd);
    nd.morale = Math.max(0, nd.morale - config.morale.lossPenalty);
  } else {
    attackerTradersLost = applyCasualties(na);
    na.morale = Math.max(0, na.morale - config.morale.lossPenalty);
  }
  return { ok: true, attacker: na, defender: nd, log: {
    won, attackPower: Math.round(atk * 10) / 10, defencePower: Math.round(def * 10) / 10,
    loot, attackerTradersLost, defenderTradersLost,
  } };
}
