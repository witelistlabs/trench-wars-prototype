import { botConfig } from "@/config/bots";
import { canRaid, raid } from "@/game/actions";
import { advance } from "@/game/firm";
import type { Firm } from "@/game/types";
import type { BotFirm } from "./make";

/** Intended for a persisted per-player incoming-raid schedule. */
export function nextBotRaidAt(now: number, rng: () => number = Math.random): number {
  const random = rng();
  if (!Number.isFinite(random) || random < 0 || random >= 1) throw new Error("Invalid random sample");
  const { min, max } = botConfig.raidIntervalHours;
  return now + (min + random * (max - min)) * 3_600_000;
}
export function eligibleRaidBots(bots: BotFirm[], player: Firm, now: number): BotFirm[] {
  const target = advance(player, now);
  return bots.filter(bot => bot.botType !== "tutorial").map(bot => ({ ...bot, ...advance(bot, now) })).filter(bot => canRaid(bot, target, now).ok);
}
/** Persist returned state; never rebuild an existing rival to force a matchup. */
export function runBotRaid(bot: BotFirm, player: Firm, now: number, rng: () => number = Math.random) {
  if (bot.botType === "tutorial") throw new Error("The tutorial bot does not raid");
  const currentBot: BotFirm = { ...bot, ...advance(bot, now) };
  const currentPlayer = advance(player, now);
  const result = raid(currentBot, currentPlayer, now, rng);
  return {
    result,
    bot: result.ok ? { ...currentBot, ...result.attacker } : currentBot,
    player: result.ok ? result.defender : currentPlayer,
    nextRaidAt: nextBotRaidAt(now, rng),
  };
}
