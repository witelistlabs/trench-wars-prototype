export const config = {
  turns: { refillAmount: 2, refillIntervalSeconds: 120, cap: 40, maxOfflineTicks: 720 },
  start: {
    capital: 1000, morale: 100, shieldHours: 24,
    staff: { juniorAnalyst: 50, seniorAnalyst: 0, juniorTrader: 30, riskManager: 0 },
  },
  units: {
    juniorAnalyst: { cost: 10, income: 0.3, attack: 0, defence: 0 },
    seniorAnalyst: { cost: 40, income: 1.4, attack: 0, defence: 0 },
    juniorTrader: { cost: 15, income: 0, attack: 5, defence: 5 },
    riskManager: { cost: 30, income: 0, attack: 0, defence: 12 },
  },
  recruit: { turnCost: 1, maxBatch: 50 },
  morale: {
    max: 100, penaltyBelow: 70, decayPerTick: 0.1, lossPenalty: 5,
    coffee: { cost: 50, turnCost: 1, gain: 10 },
  },
  recovery: { capitalBelow: 100, juniorAnalysts: 10, juniorTraders: 5 },
  scout: { turnCost: 1, defenceMargin: 0.15, capitalRounding: 100 },
  raid: {
    turnCost: 3, bandPct: 0.3, cooldownMinutes: 30,
    lootPct: 0.1, lootCapPct: 0.25, traderLossPct: 0.1,
    randomMin: 0.75, randomMax: 1.25,
    riskReductionPer: 0.01, riskReductionMax: 0.3,
  },
} as const;
