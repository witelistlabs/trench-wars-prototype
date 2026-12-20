import { botConfig } from "@/config/bots";
import { raid } from "@/game/actions";
import { score } from "@/game/firm";
import type { Firm } from "@/game/types";
import { makeBot, type BotFirm } from "./make";

export function nextBotRaidAt(now: number, rng: () => number = Math.random): number {
  const { min, max } = botConfig.raidIntervalHours;
  return now + (min + rng() * (max - min)) * 3_600_000;
}

export function runBotRaid(bot: BotFirm, player: Firm, now: number, rng: () => number = Math.random) {
  if (bot.botType === "tutorial") throw new Error("The tutorial bot does not raid");
  const { min, max } = botConfig.scale;
  const target = score(player) * (min + rng() * (max - min));
  const scaled = makeBot(bot.id, bot.name, bot.botType, target, now);
  const result = raid(scaled, player, now, rng);
  return {
    result,
    bot: result.ok ? { ...scaled, ...result.attacker } : scaled,
    nextRaidAt: nextBotRaidAt(now, rng),
  };
}
