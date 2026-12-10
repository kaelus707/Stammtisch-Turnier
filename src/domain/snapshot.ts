import { restOverview } from './rest';
import { delayMinutes, findLast, findLive, findNext, plannedStart, sortByNr, startTimestamp } from './schedule';
import { teamStats } from './stats';
import type { ScheduledMatch, Snapshot, TournamentData } from './types';
import { isFinished } from './types';

/** Ordnet die fertig gerechneten Daten der Tabelle für die Anzeige an – gewertet wird nur in der Tabelle. */
export function buildSnapshot(data: TournamentData, parseWarnings: string[] = [], now = Date.now()): Snapshot {
  const warnings = [...parseWarnings];
  const matches: ScheduledMatch[] = sortByNr(data.matches).map((x, index) => ({
    ...x, index, startMinutes: plannedStart(index, data.settings), finished: isFinished(x),
  }));
  for (const x of matches) if (x.undecided) warnings.push(`Spiel ${x.nr}: Unentschieden im K.-o.-Spiel – Sieger unbestimmt.`);
  const liveIndex = findLive(matches);
  const { ranking } = data;
  const lastIndex = findLast(matches);
  const startsAt = startTimestamp(data.settings);
  // Vor dem ersten Ergebnis und vor der Startzeit läuft noch nichts
  const started = lastIndex !== null || startsAt === null || now >= startsAt;
  const d = new Date(now);
  // Verzug nur am Turniertag und solange kein späteres Spiel schon ein Ergebnis hat (vergessenes Ergebnis)
  const sameDay = startsAt === null || new Date(startsAt).toDateString() === d.toDateString();
  const skipped = lastIndex !== null && liveIndex !== null && lastIndex > liveIndex;
  const delay = started && liveIndex !== null && sameDay && !skipped
    ? delayMinutes(matches[liveIndex].startMinutes, data.settings.matchMinutes, d.getHours() * 60 + d.getMinutes())
    : 0;
  return {
    settings: data.settings,
    tables: data.tables,
    matches,
    liveIndex,
    started,
    delay,
    nextIndices: started ? findNext(matches, liveIndex) : [0, 1].filter((i) => i < matches.length),
    lastIndex,
    rest: restOverview(data.teams, matches, liveIndex, ranking),
    ranking,
    champion: liveIndex === null ? (ranking[0] ?? null) : null,
    stats: teamStats(matches),
    warnings,
  };
}
