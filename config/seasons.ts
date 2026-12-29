export type SeasonPhase = "accumulation" | "mania" | "reckoning" | "ended";

export interface PhaseModifiers {
  incomeMult: number;
  lootMult: number;
  casualtyMult: number;
}

export const seasonConfig = {
  durationDays: 14,
  topTierRank: 10,
  phaseThresholds: {
    accumulationEnd: 0.4,
    maniaEnd: 0.8,
  },
  phaseModifiers: {
    accumulation: { incomeMult: 1.0, lootMult: 0.9, casualtyMult: 0.85 },
    mania: { incomeMult: 1.15, lootMult: 1.25, casualtyMult: 1.1 },
    reckoning: { incomeMult: 0.85, lootMult: 1.35, casualtyMult: 1.35 },
    ended: { incomeMult: 0, lootMult: 0, casualtyMult: 0 },
  } as Record<SeasonPhase, PhaseModifiers>,
} as const;
