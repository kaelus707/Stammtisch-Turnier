import type { Match, Settings } from './types';
import { isFinished } from './types';

export const sortByNr = <T extends Match>(ms: T[]): T[] => [...ms].sort((a, b) => a.nr - b.nr);

export function plannedStart(index: number, s: Settings): number | null {
  if (s.startMinutes === null || s.matchMinutes === null) return null;
  return s.startMinutes + index * (s.matchMinutes + s.breakMinutes);
}

/** Turnierbeginn als Zeitstempel (Datum TT.MM.JJJJ + Startzeit, Ortszeit des Geräts); null, wenn eins fehlt */
export function startTimestamp(s: Settings): number | null {
  const d = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s.date);
  if (!d || s.startMinutes === null) return null;
  return new Date(Number(d[3]), Number(d[2]) - 1, Number(d[1]), 0, s.startMinutes).getTime();
}

export const DELAY_SHOW_MIN = 5;

/** Minuten, die das laufende Spiel laut Plan schon zu Ende sein müsste (mindestens so weit hinterher) */
export function delayMinutes(liveStart: number | null, matchMinutes: number | null, nowMinutes: number): number {
  if (liveStart === null || matchMinutes === null) return 0;
  return Math.max(0, Math.floor(nowMinutes - (liveStart + matchMinutes)));
}

export function formatTime(min: number | null): string {
  if (min === null) return '–';
  const t = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

export function findLive(sorted: Match[]): number | null {
  const i = sorted.findIndex((x) => !isFinished(x));
  return i === -1 ? null : i;
}

export function findNext(sorted: Match[], live: number | null, count = 2): number[] {
  if (live === null) return [];
  const out: number[] = [];
  for (let i = live + 1; i < sorted.length && out.length < count; i++) if (!isFinished(sorted[i])) out.push(i);
  return out;
}

export function findLast(sorted: Match[]): number | null {
  for (let i = sorted.length - 1; i >= 0; i--) if (isFinished(sorted[i])) return i;
  return null;
}
