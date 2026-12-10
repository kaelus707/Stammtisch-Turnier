import { describe, expect, it } from 'vitest';
import { groupTable, settings, team } from './fixtures';
import { buildSnapshot } from './snapshot';
import type { ResolvedMatch, TournamentData } from './types';

const match = (nr: number, home: string, away: string, score?: [number, number], extra: Partial<ResolvedMatch> = {}): ResolvedMatch => ({
  nr, round: 'Test', group: null, home, away, homeGoals: score?.[0] ?? null, awayGoals: score?.[1] ?? null, penalties: false,
  homeSide: { team: home, label: home }, awaySide: { team: away, label: away }, winner: null, loser: null, undecided: false,
  ...extra,
});

const data = (matches: ResolvedMatch[], ranking: (string | null)[] = []): TournamentData => ({
  settings: settings(), teams: [team('X', 'A'), team('Y', 'A')], matches, tables: [groupTable('A', ['X', 'Y'])], ranking,
});

describe('buildSnapshot', () => {
  it('sortiert nach Nr., plant Startzeiten und findet das laufende Spiel', () => {
    const s = buildSnapshot(data([match(2, 'X', 'Y'), match(1, 'X', 'Y', [1, 0])]));
    expect(s.matches.map((x) => [x.nr, x.startMinutes, x.finished])).toEqual([[1, 840, true], [2, 852, false]]);
    expect(s.liveIndex).toBe(1);
    expect(s.lastIndex).toBe(0);
    expect(s.champion).toBeNull();
  });

  it('ist vor Startzeit und erstem Ergebnis noch nicht gestartet und zeigt die ersten Spiele', () => {
    const d = data([match(1, 'X', 'Y'), match(2, 'X', 'Y'), match(3, 'X', 'Y')]);
    const before = new Date(2026, 10, 14, 13, 59).getTime();
    const s = buildSnapshot(d, [], before);
    expect(s.started).toBe(false);
    expect(s.nextIndices).toEqual([0, 1]);
    expect(buildSnapshot(d, [], new Date(2026, 10, 14, 14, 0).getTime()).started).toBe(true);
    // ein eingetragenes Ergebnis startet das Turnier auch vor der Uhrzeit
    expect(buildSnapshot(data([match(1, 'X', 'Y', [1, 0]), match(2, 'X', 'Y')]), [], before).started).toBe(true);
  });

  it('berechnet den Verzug nur bei laufendem, überzogenem Spiel', () => {
    const d = data([match(1, 'X', 'Y', [1, 0]), match(2, 'X', 'Y')]);
    expect(buildSnapshot(d, [], new Date(2026, 10, 14, 14, 11).getTime()).delay).toBe(0);
    // Spiel 2: geplant 14:12-14:22, um 14:34 sind es 12 Minuten
    expect(buildSnapshot(d, [], new Date(2026, 10, 14, 14, 34).getTime()).delay).toBe(12);
    expect(buildSnapshot(data([match(1, 'X', 'Y')]), [], new Date(2026, 10, 14, 13, 0).getTime()).delay).toBe(0);
  });

  it('zeigt keinen Verzug, wenn ein späteres Spiel schon ein Ergebnis hat oder nicht Turniertag ist', () => {
    const skipped = data([match(1, 'X', 'Y'), match(2, 'X', 'Y', [1, 0])]);
    expect(buildSnapshot(skipped, [], new Date(2026, 10, 14, 16, 0).getTime()).delay).toBe(0);
    const d = data([match(1, 'X', 'Y', [1, 0]), match(2, 'X', 'Y')]);
    expect(buildSnapshot(d, [], new Date(2026, 10, 15, 14, 34).getTime()).delay).toBe(0);
  });

  it('übernimmt Tabellen und Endplatzierung aus den Daten', () => {
    const s = buildSnapshot(data([match(1, 'X', 'Y', [1, 0])], ['X', 'Y']));
    expect(s.tables[0].rows.map((r) => r.team)).toEqual(['X', 'Y']);
    expect(s.ranking).toEqual(['X', 'Y']);
    expect(s.champion).toBe('X');
    expect(s.rest[0]).toMatchObject({ team: 'X', status: 'done', place: 1 });
  });

  it('warnt bei Unentschieden im K.-o.-Spiel und übernimmt Parser-Warnungen', () => {
    const s = buildSnapshot(data([match(3, 'X', 'Y', [2, 2], { undecided: true })]), ['vom Parser']);
    expect(s.warnings).toEqual(['vom Parser', 'Spiel 3: Unentschieden im K.-o.-Spiel – Sieger unbestimmt.']);
  });
});
