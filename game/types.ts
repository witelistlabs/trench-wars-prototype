export type UnitType = "juniorAnalyst" | "seniorAnalyst" | "juniorTrader" | "riskManager";
export type Staff = Record<UnitType, number>;

export interface Firm {
  id: string;
  capital: number;
  staff: Staff;
  morale: number;
  turns: number;
  updatedAt: number;
  shieldUntil: number | null;
  lastRaided: Record<string, number>;
  /** Fractional casualties carried between lost fights. */
  traderLossCarry?: number;
}

export type Result<T> = ({ ok: true } & T) | { ok: false; error: string };
export interface ScoutReport {
  capital: number;
  defenceLow: number;
  defenceHigh: number;
  score: number;
  shielded: boolean;
}
export interface RaidLog {
  won: boolean;
  attackPower: number;
  defencePower: number;
  loot: number;
  attackerTradersLost: number;
  defenderTradersLost: number;
}
