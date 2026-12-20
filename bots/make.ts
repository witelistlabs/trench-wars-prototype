import { botConfig } from "@/config/bots";
import { config } from "@/config/game";
import { createFirm, score, unitTypes } from "@/game/firm";
import type { Firm, Staff } from "@/game/types";

export type BotType = keyof typeof botConfig.archetypes;
export type BotFirm = Firm & { name: string; botType: BotType | "tutorial" };
const prefixes = ["Northgate", "Harbor", "Ironbridge", "Kestrel", "Longview", "Meridian", "Redwood", "Stonebank", "Tidewater", "Union"];
const suffixes = ["Capital", "Partners", "Trading", "Securities", "Holdings", "Markets"];
function emptyStaff(): Staff {
  return { juniorAnalyst: 0, seniorAnalyst: 0, juniorTrader: 0, riskManager: 0 };
}
export function makeBot(id: string, name: string, botType: BotType, targetScore: number, now: number): BotFirm {
  if (!Number.isFinite(targetScore) || targetScore < 0) throw new Error("Invalid target score");
  const a = botConfig.archetypes[botType];
  const spendBudget = targetScore * (1 - a.capitalShare);
  const staff = emptyStaff();
  for (const u of unitTypes) staff[u] = Math.floor(spendBudget * a.spend[u] / config.units[u].cost);
  const invested = unitTypes.reduce((n, u) => n + staff[u] * config.units[u].cost, 0);
  return {
    id, name, botType, capital: Math.max(0, Math.round(targetScore) - invested), staff,
    morale: config.morale.max, turns: config.turns.cap, updatedAt: now,
    shieldUntil: null, lastRaided: {}, traderLossCarry: 0,
  };
}
export function makeTutorialBot(id: string, now: number): BotFirm {
  const staff = emptyStaff();
  staff.juniorAnalyst = botConfig.tutorial.juniorAnalyst;
  const invested = staff.juniorAnalyst * config.units.juniorAnalyst.cost;
  return {
    id, name: "Tutorial Firm", botType: "tutorial",
    capital: Math.max(0, score(createFirm("starter-reference", now)) - invested), staff,
    morale: config.morale.max, turns: config.turns.cap, updatedAt: now,
    shieldUntil: null, lastRaided: {}, traderLossCarry: 0,
  };
}
export function seedBots(now: number): BotFirm[] {
  const { count, minScore, maxScore } = botConfig.seed;
  const types = Object.keys(botConfig.archetypes) as BotType[];
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0;
    const target = minScore * (maxScore / minScore) ** t;
    const name = `${prefixes[i % prefixes.length]} ${suffixes[Math.floor(i / prefixes.length) % suffixes.length]}`;
    return makeBot(`bot-${i + 1}`, name, types[i % types.length], target, now);
  });
}
