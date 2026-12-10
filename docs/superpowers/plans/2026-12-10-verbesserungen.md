# Verbesserungen vor dem Turnier am 02.01.2027 – Implementierungsplan

**Ziel:** Die offenen Punkte aus der Analyse vom 10.12.2026 umsetzen (Verzug, Neunmeter, Aushang, Mein Team,
Hallenansicht, Link-Vorschau, Regeln, Turnierbaum, Team-Statistik, Siegerliste, Offline-Stand).

**Spec:** keine eigene Spec-Datei; dieser Plan ist die Autorität. Bestehende Architektur siehe
`docs/superpowers/specs/2026-10-10-stammtisch-turnier-design.md` und `2026-10-10-excel-rechnet-design.md`.

## Global Constraints

- Alle sichtbaren Texte auf Deutsch, Stil wie die bestehende Seite (kurz, Du-Form, „Uhr“, „Spiel 12“).
- Svelte 5 mit Runes (`$state`, `$derived`, `$props`), TypeScript. Bestehende Muster und CSS-Variablen aus
  `src/app.css`/`src/theme.css` nutzen (`--accent`, `--surface`, `--text-muted`, `--mono`, Klassen `card`, `stack`,
  `section-title`, `muted`, `num`). Mobile zuerst, 16px Seitenrand, keine horizontale Scrollleiste.
- Rechenlogik gehört nach `src/domain/` als reine Funktionen mit Vitest-Tests daneben (`*.test.ts`).
  Gewertet wird weiterhin nur im Google-Sheet; die Seite rechnet nur Anzeige-Hilfen.
- **Keine neuen Laufzeit-Abhängigkeiten.** Dev-Abhängigkeiten nur wo im Task erlaubt.
- Keine personenbezogenen Daten (keine Spielernamen). Keine externen Dienste außer GitHub Pages und
  `docs.google.com`. Keine Cookies, kein Tracking.
- Jeder Task endet mit grünem `npm test`, `npm run check` und `npm run build`. Wenn die Vorlage
  (`tools/template.ts`) geändert wird: `npm run template` und `npm run demo` ausführen und die erzeugten Dateien
  mit committen.
- Ein Commit pro Task (Fix-Commits danach erlaubt), Nachricht im Stil `feat: …` auf Deutsch, letzte Zeile
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Bestehendes Verhalten bleibt, außer der Task ändert es ausdrücklich. Keine Umbauten außerhalb des Task-Umfangs.

---

### Task 1: Verzug anzeigen

**Warum:** Zeiten werden starr gerechnet (Start + Index × (Spieldauer + Pause)). Läuft das Turnier hinterher, sind
alle späteren Zeiten falsch.

**Dateien:** `src/domain/schedule.ts` (+ Test), `src/domain/snapshot.ts`, `src/domain/types.ts`,
`src/ui/components/MatchCard.svelte`, `src/ui/tabs/Now.svelte`, `src/ui/tabs/Schedule.svelte`,
`src/domain/snapshot.test.ts`.

**Verhalten:**
- Neue reine Funktion `delayMinutes(liveStart: number | null, matchMinutes: number | null, nowMinutes: number): number`
  in `schedule.ts`: Verzug = `max(0, nowMinutes − (liveStart + matchMinutes))`, ganzzahlig abgerundet; `0`, wenn
  `liveStart` oder `matchMinutes` null ist. Bedeutung: Das laufende Spiel hätte laut Plan schon zu Ende sein müssen –
  um so viel sind wir mindestens hinterher.
- `buildSnapshot` bekommt das schon vorhandene `now` und berechnet `delay: number` (Minuten) im `Snapshot`:
  nur wenn `started` und `liveIndex !== null`, sonst `0`. `nowMinutes` = Minuten seit Mitternacht in Ortszeit aus
  `now` (`new Date(now).getHours() * 60 + getMinutes()`).
- Anzeige erst ab `delay >= 5` (Konstante `DELAY_SHOW_MIN = 5` in `schedule.ts`, exportiert):
  - `Now.svelte`: unter der Überschrift „Jetzt“ eine Zeile `ca. {delay} Min. Verzug` in `--accent-text`.
  - `MatchCard`: neue optionale Prop `delay = 0`. Bei nicht beendeten, nicht laufenden Spielen mit Startzeit wird
    die Zeit als `~{formatTime(start + delay)} Uhr` angezeigt und darunter/daneben klein und gedämpft
    `geplant {formatTime(start)}`. Bei `delay < 5`, beendeten oder laufenden Spielen bleibt die Anzeige wie bisher.
  - Now, Schedule und Final reichen `snapshot.delay` an `MatchCard` weiter.
- Tests: `delayMinutes` (pünktlich → 0, 12 Min. drüber → 12, null-Fälle → 0); Snapshot-Test, dass `delay` vor
  Turnierstart 0 ist und bei laufendem überzogenem Spiel stimmt (mit festem `now`).

### Task 2: Neunmeterschießen kennzeichnen

**Warum:** Ein K.-o.-Ergebnis nach Neunmeterschießen (Gesamtstand inkl. Neunmeter, z. B. 6:5) sieht aus wie ein
normales Ergebnis.

**Dateien:** `tools/template.ts` (+ `tools/template.test.ts`), `src/data/parse.ts` (+ Test), `src/domain/types.ts`,
`src/ui/components/MatchCard.svelte`, `README.md`, erzeugte `vorlage/stammtisch-turnier.xlsx` und `public/demo/*.csv`.

**Verhalten:**
- Vorlage, Blatt `Spielplan`: neue Spalte N mit Überschrift `n.N.` (Breite 6). In den K.-o.-Zeilen (Phase ≠
  `Gruppenphase`) gelb (`INPUT`) markiert, Gruppenzeilen leer und ohne Füllung. Spalten L und M bleiben
  ausgeblendet. Keine Formel hängt von N ab.
- Parser: Spalte `n.N.` ist **optional** (fehlt sie, gilt `false`, keine Warnung). Ein Spiel hat
  `penalties: boolean` (neues Feld in `Match`), `true` wenn die Zelle nach Trim und Kleinschreibung einer von
  `x`, `ja`, `j`, `1`, `true`, `wahr` ist. Bei Gruppenspielen wird ein gesetztes `n.N.` ignoriert und eine Warnung
  `Spiel {nr}: „n.N.“ gilt nur für K.-o.-Spiele, ignoriert.` ausgegeben.
- `MatchCard`: bei `penalties` und beendetem Spiel steht unter dem Ergebnis klein `n. N.` (gedämpft, Mono-Schrift).
- README, Abschnitt zu Ergebnissen: Satz ergänzen, dass bei Entscheidung im Neunmeterschießen in Spalte `n.N.` ein
  `x` eingetragen wird.
- Tests: Parser (x → true, leer → false, Spalte fehlt → false ohne Warnung, Gruppenspiel mit x → Warnung);
  Template-Test für die Spaltenüberschrift.

### Task 3: QR-Aushang für die Halle

**Warum:** Niemand tippt `kaelus707.github.io/Stammtisch-Turnier` ab.

**Dateien:** `tools/qr.ts` (neu), `package.json` (Script `qr` und devDependency `qrcode` + `@types/qrcode`),
`public/qr.svg` (erzeugt), `public/aushang.html` (neu), `README.md`.

**Verhalten:**
- `npm run qr` erzeugt mit dem npm-Paket `qrcode` (nur devDependency) `public/qr.svg` für die URL
  `https://kaelus707.github.io/Stammtisch-Turnier/` (Fehlerkorrektur `M`, Rand 2, schwarz auf weiß).
- `public/aushang.html`: eigenständige, druckfertige A4-Hochformat-Seite (helles Layout, `@page { size: A4; margin:
  15mm }`), `<meta name="robots" content="noindex">`, keine externen Ressourcen. Inhalt: Überschrift
  „Stammtischturnier“, Unterzeile „Spielplan, Ergebnisse und Tabellen live“, das QR-Bild (`qr.svg`, ca. 120 mm
  breit), darunter die Adresse als Text, Fußzeile „Mit der Handykamera scannen“. Am Bildschirm ein Knopf „Drucken“
  (`window.print()`), der im Druck ausgeblendet ist.
- README: Abschnitt „Aushang“ mit Hinweis auf `…/aushang.html` und `npm run qr`.
- Test: `tools/qr.test.ts` prüft, dass die erzeugte SVG der committeten `public/qr.svg` entspricht (wie
  `tools/demo.test.ts` es für die Demo-CSVs macht).

### Task 4: „Mein Team“ überall

**Warum:** Der Team-Filter im Spielplan gilt nur dort. Zuschauer wollen ihr Team überall schnell finden.

**Dateien:** `src/ui/myTeam.svelte.ts` (neu), `src/ui/tabs/Schedule.svelte`, `src/ui/components/StandingsTable.svelte`,
`src/ui/components/RestList.svelte`, `src/ui/components/MatchCard.svelte`, `src/ui/tabs/Now.svelte`.

**Verhalten:**
- Gemeinsamer reaktiver Zustand `myTeam` (Svelte-5-Runes-Modul, `.svelte.ts`) mit demselben localStorage-Schlüssel
  `stammtisch-team-filter` wie bisher, try/catch wie bisher. Schedule nutzt ihn statt des lokalen Zustands; die
  Auswahl im Spielplan bleibt die einzige Stelle, an der man das Team setzt.
- Hervorhebung, wenn ein Team gewählt ist (und es in den Daten existiert):
  - Tabellen: Zeile des Teams mit Hintergrund `color-mix(in srgb, var(--accent) 14%, transparent)`.
  - Pausenliste (Jetzt): dieselbe Hervorhebung für den Eintrag des Teams.
  - MatchCard: Teamname des eigenen Teams unterstrichen in `--accent-text` (Klasse `mine`).
  - Jetzt: Ist das eigene Team im laufenden oder in den nächsten Spielen nicht dabei, oben eine kleine Karte
    „Dein Team: {Name} · {restLabel}“ (Text aus `restLabel` der `RestEntry` des Teams). Nur bei `started`.
- Keine neuen Tests nötig außer wenn Logik in `src/domain` entsteht.

### Task 5: Hallenansicht für Fernseher/Beamer

**Warum:** In der Halle soll ein großer Bildschirm den Stand zeigen.

**Dateien:** `src/ui/App.svelte`, `src/ui/tabs/Tv.svelte` (neu).

**Verhalten:**
- Aufruf über `#tv`. Kein Eintrag in der unteren Tab-Leiste; Kopfzeile, Tab-Leiste und Datenschutz-Link werden in
  diesem Modus ausgeblendet. Eine Zeile oben mit Turniername, Uhrzeit (aktuelle Uhrzeit, jede Sekunde
  aktualisiert, Format `HH:MM`) und dem „Stand“-Punkt.
- Layout für Querformat ab 900px Breite: links „Jetzt“ (laufendes Spiel groß, darunter „Als Nächstes“ und Verzug
  wie in Task 1), rechts beide Gruppentabellen untereinander. Ab der Finalrunde (alle Gruppenspiele beendet)
  rechts stattdessen Halbfinale/Finale-Karten bzw. der Endstand. Schriftgröße per `clamp()` deutlich größer
  (Basis ca. 1.4rem bei 1920px).
- Bildschirm wach halten mit der Screen Wake Lock API, falls vorhanden (`navigator.wakeLock?.request('screen')`),
  bei `visibilitychange` neu anfordern; Fehler still ignorieren.
- Unter 900px Breite einfach die Inhalte untereinander.
- Die vorhandenen Komponenten (`MatchCard`, `StandingsTable`) wiederverwenden.

### Task 6: Link-Vorschau für WhatsApp & Co.

**Dateien:** `index.html`.

**Verhalten:** Open-Graph- und Beschreibungs-Tags: `description` und `og:description` „Spielplan, Ergebnisse und
Tabellen des Stammtischturniers – live.“, `og:title` „Stammtischturnier“, `og:type` `website`, `og:url`
`https://kaelus707.github.io/Stammtisch-Turnier/`, `og:locale` `de_DE`. Kein `og:image` (es gibt kein PNG und
keine Abhängigkeit zum Rastern). `<html lang="de">` bleibt.

### Task 7: Regeln und Infos

**Dateien:** `src/ui/components/Rules.svelte` (neu), `src/ui/tabs/Tables.svelte`, `src/data/parse.ts` (+ Test),
`src/domain/types.ts`.

**Verhalten:**
- Neue optionale Einstellung `Ort` im Blatt `Einstellungen` (Zeile mit `Feld` = `Ort`). Fehlt sie, keine Warnung;
  `Settings.place: string` (leer, wenn nicht gesetzt). Vorlage nicht ändern (optional, der Veranstalter trägt sie bei
  Bedarf ein; README-Satz ergänzen).
- `Rules.svelte` am Ende des Tabellen-Tabs als `card` mit Überschrift `Regeln` (`section-title` davor):
  - Wann/Wo: `{date} ab {Startzeit} Uhr`, dazu `· {Ort}` wenn gesetzt.
  - Spielzeit: `{Spieldauer} Min. pro Spiel, {Pause} Min. Pause`.
  - Wertung: `Sieg 3, Unentschieden 1, Niederlage 0 Punkte.`
  - Bei Punktgleichheit: `1. Tordifferenz, 2. direkter Vergleich (Punkte, dann Tordifferenz), 3. mehr Tore,
    4. Los.`
  - Finalrunde: `Platz 1 und 2 jeder Gruppe spielen über Kreuz das Halbfinale, die anderen spielen um Platz 5, 7
    und 9. K.-o.-Spiele ohne Sieger werden per Neunmeterschießen entschieden.`
  Fehlende Werte (null) lassen die jeweilige Zeile weg.

### Task 8: Turnierbaum als Grafik

**Dateien:** `src/ui/components/Bracket.svelte` (neu), `src/ui/tabs/Final.svelte`.

**Verhalten:**
- Im Finale-Tab oberhalb der bisherigen Halbfinal-/Finalkarten ein kompakter Baum: zwei Halbfinal-Kästen links
  untereinander, Finale rechts mittig, mit Verbindungslinien (CSS-Rahmen oder Inline-SVG, theme-Farben). Jeder Kasten
  zeigt beide Seiten (`label`), Ergebnis wenn beendet, Sieger fett; laufendes Spiel mit `--accent`-Rahmen.
  Das Spiel um Platz 3 klein unter dem Finale.
- Passt ohne horizontales Scrollen auf 360px Breite (lange Namen umbrechen).
- Die bestehenden Karten-Abschnitte „Halbfinale“ und „Platz 3 und Finale“ entfallen dafür; „Endstand“ und
  „Platzierungsspiele“ bleiben.

### Task 9: Team-Statistik

**Dateien:** `src/domain/stats.ts` (+ `stats.test.ts`), `src/domain/types.ts`, `src/domain/snapshot.ts`,
`src/ui/components/Stats.svelte` (neu), `src/ui/tabs/Tables.svelte`.

**Verhalten:**
- Reine Funktion `teamStats(matches: ScheduledMatch[]): TeamStats` über alle **beendeten** Spiele mit zwei echten
  Teams (`homeSide.team` und `awaySide.team` nicht null), Gruppen- und K.-o.-Spiele:
  - `mostGoals`: Team(s) mit den meisten erzielten Toren + Anzahl.
  - `bestDefense`: Team(s) mit den wenigsten Gegentoren pro Spiel (Wert auf 1 Nachkommastelle), nur Teams mit ≥ 1
    Spiel.
  - `biggestWin`: Spiel(e) mit der größten Tordifferenz (Nr., Sieger, Verlierer, Ergebnis); bei Gleichstand das mit
    mehr Toren, dann kleinere Nr.
  - `totalGoals` und `avgGoals` (pro Spiel, 1 Nachkommastelle).
  Bei 0 beendeten Spielen: `null`.
  Gleichstände bei mostGoals/bestDefense: alle Teams, alphabetisch (`localeCompare(…, 'de')`).
- `Snapshot.stats: TeamStats | null`.
- `Stats.svelte` im Tabellen-Tab zwischen Tabellen und Regeln: `section-title` „Statistik“, `card` mit Zeilen
  „Meiste Tore“, „Beste Abwehr“ (`x,x Gegentore pro Spiel`, deutsches Komma), „Höchster Sieg“ (`Spiel 7: A 5:0 B`),
  „Tore gesamt“ (`{total} · Ø {avg} pro Spiel`). Nur sichtbar, wenn `stats` nicht null.
- Tests für alle Kennzahlen inkl. Gleichstand und Platzhalter-Spielen.

### Task 10: Siegerliste

**Dateien:** `src/data/history.ts` (neu), `src/ui/tabs/Final.svelte`, `README.md`.

**Verhalten:**
- `export const PAST_WINNERS: { year: string; team: string }[] = [];` mit Kommentar, dass hier nach jedem Turnier
  der Sieger nachgetragen wird (neuester zuerst).
- Final-Tab ganz unten: `section-title` „Bisherige Sieger“ und eine `card`-Liste `Jahr – Team`, nur wenn die Liste
  nicht leer ist.
- README: ein Satz, wo man den Sieger nachträgt.

### Task 11: Letzten Stand offline zeigen und als App speichern

**Dateien:** `src/data/cache.ts` (+ Test), `src/ui/App.svelte`, `public/manifest.webmanifest` (neu), `index.html`,
`public/datenschutz.html`.

**Verhalten:**
- Nach jedem erfolgreichen Laden die Roh-CSVs (`RawSheets`) und `loadedAt` unter dem localStorage-Schlüssel
  `stammtisch-cache-v1` als JSON speichern (try/catch, Fehler ignorieren). Beim Start, **bevor** der erste Abruf
  fertig ist, einen vorhandenen Cache sofort parsen und anzeigen (Snapshot daraus bauen) mit `loadedAt` aus dem
  Cache; schlägt der Abruf dann fehl, erscheint wie bisher der Offline-Banner „Offline – Daten von HH:MM Uhr“.
  Ungültiger/veralteter Cache (fehlende Schlüssel, JSON-Fehler) wird ignoriert und gelöscht.
- `cache.ts` mit `saveCache(raw, loadedAt, storage = localStorage)` und `loadCache(storage = localStorage)`
  (`{ raw, loadedAt } | null`), Storage injizierbar für Tests.
- Manifest: `name` „Stammtischturnier“, `short_name` „Turnier“, `start_url` `./`, `scope` `./`, `display`
  `standalone`, `background_color`/`theme_color` `#101012`, `icons`: `logo.svg` mit `sizes: "any"`,
  `type: "image/svg+xml"`. In `index.html` per `<link rel="manifest">` einbinden (Vite-Base beachten). Kein Service
  Worker.
- Datenschutz: Abschnitt „Was diese Seite macht“ ergänzen: Der Browser speichert zusätzlich den zuletzt geladenen
  Turnierstand lokal, damit er bei schlechtem Empfang sichtbar bleibt; nichts davon wird übertragen.
- Tests für `saveCache`/`loadCache` (Rundlauf, kaputtes JSON → null und gelöscht, Storage wirft → kein Absturz).
