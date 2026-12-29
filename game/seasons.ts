import { seasonConfig, type PhaseModifiers, type SeasonPhase } from "@/config/seasons";

export interface Season {
  id: string;
  name: string;
  startsAt: number;
  endsAt: number;
}

export interface RankedFirm {
  id: string;
  accountId: string;
  score: number;
  capital: number;
}

export interface SeasonCloseSummary {
  seasonId: string;
  closedAt: number;
  winnerFirmId: string | null;
  topTierAccountIds: string[];
  standings: Array<RankedFirm & { rank: number }>;
}

export function getSeasonPhase(season: Season, now: number): SeasonPhase {
  if (!Number.isFinite(now)) throw new Error("Invalid timestamp");
  if (now >= season.endsAt) return "ended";
  const duration = season.endsAt - season.startsAt;
  if (duration <= 0) return "ended";
  const progress = Math.max(0, (now - season.startsAt) / duration);
  if (progress < seasonConfig.phaseThresholds.accumulationEnd) return "accumulation";
  if (progress < seasonConfig.phaseThresholds.maniaEnd) return "mania";
  return "reckoning";
}

export function getPhaseModifiers(phase: SeasonPhase): PhaseModifiers {
  return seasonConfig.phaseModifiers[phase];
}

export function closeSeason(season: Season, firms: RankedFirm[], now: number): SeasonCloseSummary {
  const sorted = [...firms].sort((a, b) => b.score - a.score || b.capital - a.capital || a.id.localeCompare(b.id));
  const standings = sorted.map((f, i) => ({ ...f, rank: i + 1 }));
  return {
    seasonId: season.id,
    closedAt: now,
    winnerFirmId: standings[0]?.id ?? null,
    topTierAccountIds: standings.slice(0, seasonConfig.topTierRank).map((f) => f.accountId),
    standings,
  };
}
