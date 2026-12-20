export const botConfig = {
  seed: { count: 60, minScore: 1000, maxScore: 8000 },
  scale: { min: 0.8, max: 1.1 },
  raidIntervalHours: { min: 4, max: 12 },
  archetypes: {
    turtle: {
      capitalShare: 0.3,
      spend: { juniorAnalyst: 0.15, seniorAnalyst: 0.05, juniorTrader: 0.4, riskManager: 0.4 },
    },
    raider: {
      capitalShare: 0.3,
      spend: { juniorAnalyst: 0.15, seniorAnalyst: 0.05, juniorTrader: 0.75, riskManager: 0.05 },
    },
    farmer: {
      capitalShare: 0.5,
      spend: { juniorAnalyst: 0.5, seniorAnalyst: 0.3, juniorTrader: 0.2, riskManager: 0 },
    },
  },
  tutorial: { capital: 1000, juniorAnalyst: 4 },
} as const;
