export type TombstoneId =
  | "seasonWinner"
  | "topTierCharter"
  | "hostileTakeover"
  | "blackSwanSurvivor"
  | "ghostFloor"
  | "tournamentChampion"
  | "blackBoxSurvivor";

export interface TombstoneRecord {
  accountId: string;
  tombstoneId: TombstoneId;
  seasonId: string;
  awardedAt: number;
  metadata?: Record<string, string | number>;
}

export function hasTombstone(
  existing: readonly TombstoneRecord[],
  accountId: string,
  tombstoneId: TombstoneId,
  seasonId: string,
): boolean {
  return existing.some(
    (t) => t.accountId === accountId && t.tombstoneId === tombstoneId && t.seasonId === seasonId,
  );
}

export function awardTombstone(
  existing: readonly TombstoneRecord[],
  accountId: string,
  tombstoneId: TombstoneId,
  seasonId: string,
  now: number,
  metadata?: Record<string, string | number>,
): { records: TombstoneRecord[]; awarded: boolean } {
  if (hasTombstone(existing, accountId, tombstoneId, seasonId)) {
    return { records: [...existing], awarded: false };
  }
  const next: TombstoneRecord = { accountId, tombstoneId, seasonId, awardedAt: now, metadata };
  return { records: [...existing, next], awarded: true };
}
