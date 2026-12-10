import { describe, expect, it } from 'vitest';
import { scheduled } from './fixtures';
import { teamStats } from './stats';
import type { ScheduledMatch } from './types';

const g = (index: number, home: string | null, away: string | null, hg: number, ag: number): ScheduledMatch =>
  ({ ...scheduled(index, home, away, true), homeGoals: hg, awayGoals: ag });

describe('teamStats', () => {
  it('ist null ohne beendete Spiele und ignoriert offene und Platzhalter-Spiele', () => {
    expect(teamStats([])).toBeNull();
    expect(teamStats([scheduled(0, 'A', 'B', false), g(1, null, 'B', 9, 0)])).toBeNull();
  });

  it('berechnet alle Kennzahlen', () => {
    const s = teamStats([g(0, 'A', 'B', 5, 0), g(1, 'C', 'A', 1, 2), g(2, 'B', 'C', 0, 0), g(3, null, 'C', 7, 0)])!;
    expect(s.mostGoals).toEqual({ teams: ['A'], goals: 7 });
    expect(s.bestDefense).toEqual({ teams: ['A'], perGame: 0.5 });
    expect(s.biggestWin).toEqual({ nr: 1, winner: 'A', loser: 'B', winnerGoals: 5, loserGoals: 0 });
    expect(s.totalGoals).toBe(8);
    expect(s.avgGoals).toBe(2.7);
  });

  it('ignoriert Spiele mit Neunmeterschießen (Ergebnis enthält die Neunmeter)', () => {
    expect(teamStats([{ ...g(0, 'A', 'B', 6, 5), penalties: true }])).toBeNull();
  });

  it('listet Gleichstände alphabetisch', () => {
    const s = teamStats([g(0, 'Ö', 'B', 2, 2), g(1, 'A', 'Z', 2, 2)])!;
    expect(s.mostGoals.teams).toEqual(['A', 'B', 'Ö', 'Z']);
    expect(s.bestDefense.teams).toEqual(['A', 'B', 'Ö', 'Z']);
    expect(s.biggestWin).toBeNull();
  });

  it('entscheidet gleichen Vorsprung nach Toren, dann Nr.', () => {
    expect(teamStats([g(0, 'A', 'B', 1, 0), g(1, 'C', 'D', 0, 3), g(2, 'E', 'F', 4, 1)])!.biggestWin!.nr).toBe(3);
    expect(teamStats([g(0, 'A', 'B', 2, 0), g(1, 'C', 'D', 0, 2)])!.biggestWin!.nr).toBe(1);
  });
});
