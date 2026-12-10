import type { ScheduledMatch, TeamStats } from './types';

const round1 = (x: number): number => Math.round(x * 10) / 10;
const byName = (a: string, b: string): number => a.localeCompare(b, 'de');

/** Kennzahlen über alle beendeten Spiele mit zwei echten Teams; null, wenn es noch keine gibt. */
export function teamStats(matches: ScheduledMatch[]): TeamStats | null {
  const played = matches.flatMap((x) =>
    x.finished && !x.penalties && x.homeSide.team && x.awaySide.team
      ? [{ nr: x.nr, home: x.homeSide.team, away: x.awaySide.team, hg: x.homeGoals ?? 0, ag: x.awayGoals ?? 0 }]
      : []);
  if (played.length === 0) return null;

  const per = new Map<string, { goals: number; against: number; games: number }>();
  for (const p of played) {
    for (const [t, f, a] of [[p.home, p.hg, p.ag], [p.away, p.ag, p.hg]] as const) {
      const e = per.get(t) ?? { goals: 0, against: 0, games: 0 };
      e.goals += f; e.against += a; e.games++;
      per.set(t, e);
    }
  }
  const rows = [...per].map(([team, e]) => ({ team, ...e, avgAgainst: e.against / e.games }));
  const maxGoals = Math.max(...rows.map((r) => r.goals));
  const minAgainst = Math.min(...rows.map((r) => r.avgAgainst));

  const wins = played.filter((p) => p.hg !== p.ag).map((p) => {
    const homeWon = p.hg > p.ag;
    return {
      nr: p.nr, winner: homeWon ? p.home : p.away, loser: homeWon ? p.away : p.home,
      winnerGoals: Math.max(p.hg, p.ag), loserGoals: Math.min(p.hg, p.ag),
    };
  }).sort((a, b) =>
    (b.winnerGoals - b.loserGoals) - (a.winnerGoals - a.loserGoals)
    || (b.winnerGoals + b.loserGoals) - (a.winnerGoals + a.loserGoals) || a.nr - b.nr);

  const totalGoals = played.reduce((s, p) => s + p.hg + p.ag, 0);
  return {
    mostGoals: { teams: rows.filter((r) => r.goals === maxGoals).map((r) => r.team).sort(byName), goals: maxGoals },
    bestDefense: {
      teams: rows.filter((r) => r.avgAgainst === minAgainst).map((r) => r.team).sort(byName),
      perGame: round1(minAgainst),
    },
    biggestWin: wins[0] ?? null, // null, wenn alle Spiele unentschieden endeten
    totalGoals,
    avgGoals: round1(totalGoals / played.length),
  };
}
