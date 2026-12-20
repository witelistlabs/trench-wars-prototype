export const botConfig = {
  seed: { count: 60, minScore: 1000, maxScore: 8000 },
  raidIntervalHours: { min: 6, max: 12 },
  archetypes: {
    turtle: { capitalShare: 0.7, spend: { juniorAnalyst: 0.15, seniorAnalyst: 0.05, juniorTrader: 0.4, riskManager: 0.4 } },
    raider: { capitalShare: 0.69, spend: { juniorAnalyst: 0.15, seniorAnalyst: 0.05, juniorTrader: 0.75, riskManager: 0.05 } },
    farmer: { capitalShare: 0.5, spend: { juniorAnalyst: 0.35, seniorAnalyst: 0.25, juniorTrader: 0.4, riskManager: 0 } },
  },
  tutorial: { juniorAnalyst: 40 },
} as const;
