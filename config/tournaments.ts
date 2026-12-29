import type { MarketEvent } from "./packages";

export type TrackId = "solPerps" | "defiYield" | "macroRates" | "memeMomentum";

export interface TrackSpec {
  id: TrackId;
  baseReturn: number;
  eventMult: Record<MarketEvent, number>;
}

export const tournamentConfig = {
  durationHours: 48,
  minDesks: 5,
  prizes: [1000, 500, 250] as readonly number[],
  tracks: {
    solPerps: {
      id: "solPerps",
      baseReturn: 1.15,
      eventMult: { neutral: 1.0, bull: 1.45, liquidityCrisis: 0.7, cryptoCrash: 0.45 },
    },
    defiYield: {
      id: "defiYield",
      baseReturn: 1.0,
      eventMult: { neutral: 1.05, bull: 1.15, liquidityCrisis: 0.55, cryptoCrash: 0.85 },
    },
    macroRates: {
      id: "macroRates",
      baseReturn: 0.95,
      eventMult: { neutral: 1.0, bull: 0.95, liquidityCrisis: 1.35, cryptoCrash: 1.3 },
    },
    memeMomentum: {
      id: "memeMomentum",
      baseReturn: 1.25,
      eventMult: { neutral: 0.9, bull: 1.75, liquidityCrisis: 0.5, cryptoCrash: 0.25 },
    },
  } as Record<TrackId, TrackSpec>,
} as const;
