import type { MarketEvent, PackageId } from "@/config/packages";
import { tournamentConfig, type TrackId } from "@/config/tournaments";
import { getPackageIncomeMultiplier } from "./packages";

export interface Tournament {
  id: string;
  seasonId: string;
  name: string;
  startsAt: number;
  endsAt: number;
}

export interface TournamentEntry {
  firmId: string;
  accountId: string;
  trackId: TrackId;
  deskCount: number;
  activePackage: PackageId | null;
}

export interface TournamentResultRow extends TournamentEntry {
  finalScore: number;
  rank: number;
  prizeCapital: number;
}

export function validateTournamentEntry(
  tournament: Tournament,
  entry: TournamentEntry,
  availableDesks: number,
  now: number,
): { ok: true } | { ok: false; error: string } {
  if (now < tournament.startsAt || now >= tournament.endsAt) {
    return { ok: false, error: "Tournament is not open" };
  }
  if (!Object.hasOwn(tournamentConfig.tracks, entry.trackId)) {
    return { ok: false, error: "Unknown market track" };
  }
  if (entry.deskCount < tournamentConfig.minDesks) {
    return { ok: false, error: "Not enough desks allocated" };
  }
  if (entry.deskCount > availableDesks) {
    return { ok: false, error: "Allocated desks exceed available staff" };
  }
  return { ok: true };
}

export function resolveTournament(
  entries: readonly TournamentEntry[],
  marketEvent: MarketEvent,
  rng: () => number = Math.random,
): TournamentResultRow[] {
  const scored = entries.map((e) => {
    const track = tournamentConfig.tracks[e.trackId];
    const pkgMult = getPackageIncomeMultiplier(e.activePackage, marketEvent);
    const variance = 0.9 + rng() * 0.2;
    const raw = e.deskCount * 100 * track.baseReturn * track.eventMult[marketEvent] * pkgMult * variance;
    return { ...e, finalScore: Math.round(raw) };
  });

  scored.sort((a, b) => b.finalScore - a.finalScore || a.firmId.localeCompare(b.firmId));

  return scored.map((row, idx) => ({
    ...row,
    rank: idx + 1,
    prizeCapital: tournamentConfig.prizes[idx] ?? 0,
  }));
}
