import { describe, expect, it } from 'vitest';
import { m, settings } from './fixtures';
import { findLast, findLive, findNext, delayMinutes, formatTime, plannedStart, sortByNr, startTimestamp } from './schedule';

describe('schedule', () => {
  it('sortiert nach Nr.', () => {
    expect(sortByNr([m(3, 'a', 'b'), m(1, 'c', 'd'), m(2, 'e', 'f')]).map((x) => x.nr)).toEqual([1, 2, 3]);
  });

  it('berechnet die geplante Uhrzeit aus Start, Spieldauer und Pause', () => {
    expect(plannedStart(0, settings())).toBe(840);
    expect(formatTime(plannedStart(2, settings()))).toBe('14:24');
  });

  it('liefert null, wenn Startzeit oder Spieldauer fehlt', () => {
    expect(plannedStart(1, settings({ startMinutes: null }))).toBeNull();
    expect(plannedStart(1, settings({ matchMinutes: null }))).toBeNull();
    expect(formatTime(null)).toBe('–');
  });

  it('formatiert über Mitternacht hinaus', () => {
    expect(formatTime(24 * 60 + 10)).toBe('00:10');
  });

  it('nimmt das erste Spiel ohne Ergebnis als Live-Spiel, auch wenn später schon Ergebnisse stehen', () => {
    const ms = [m(1, 'a', 'b', [1, 0]), m(2, 'c', 'd'), m(3, 'e', 'f', [2, 2]), m(4, 'g', 'h'), m(5, 'i', 'j')];
    expect(findLive(ms)).toBe(1);
    expect(findNext(ms, 1)).toEqual([3, 4]);
    expect(findLast(ms)).toBe(2);
  });

  it('wertet halb eingetragene Ergebnisse als offen', () => {
    const half = { ...m(1, 'a', 'b'), homeGoals: 3 };
    expect(findLive([half])).toBe(0);
  });

  it('meldet Turnierende, wenn alle Spiele ein Ergebnis haben', () => {
    const ms = [m(1, 'a', 'b', [1, 0])];
    expect(findLive(ms)).toBeNull();
    expect(findNext(ms, null)).toEqual([]);
    expect(findLast([m(1, 'a', 'b')])).toBeNull();
  });
});

describe('startTimestamp', () => {
  it('kombiniert Datum und Startzeit, null bei fehlendem oder ungültigem Datum', () => {
    expect(startTimestamp(settings({ date: '2.1.2027', startMinutes: 9 * 60 + 30 }))).toBe(new Date(2027, 0, 2, 9, 30).getTime());
    expect(startTimestamp(settings({ date: '' }))).toBeNull();
    expect(startTimestamp(settings({ date: '2027-01-02' }))).toBeNull();
    expect(startTimestamp(settings({ startMinutes: null }))).toBeNull();
  });
});

describe('delayMinutes', () => {
  it('ist 0 pünktlich, sonst die Minuten nach dem geplanten Spielende', () => {
    expect(delayMinutes(840, 10, 849)).toBe(0);
    expect(delayMinutes(840, 10, 862)).toBe(12);
  });
  it('ist 0 ohne Startzeit oder Spieldauer', () => {
    expect(delayMinutes(null, 10, 900)).toBe(0);
    expect(delayMinutes(840, null, 900)).toBe(0);
  });
});
