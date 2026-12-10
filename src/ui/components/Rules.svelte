<script lang="ts">
  import { formatTime } from '../../domain/schedule';
  import type { Settings } from '../../domain/types';

  let { settings: s }: { settings: Settings } = $props();
  const wann = $derived(
    [s.date && s.startMinutes !== null ? `${s.date} ab ${formatTime(s.startMinutes)} Uhr` : '', s.place]
      .filter(Boolean).join(' · '),
  );
</script>

<h2 class="section-title">Regeln</h2>
<ul class="card rules">
  {#if wann}<li>{wann}</li>{/if}
  {#if s.matchMinutes !== null}<li>Spielzeit: {s.matchMinutes} Min. pro Spiel, {s.breakMinutes} Min. Pause</li>{/if}
  <li>Wertung: Sieg 3, Unentschieden 1, Niederlage 0 Punkte.</li>
  <li>Bei Punktgleichheit: 1. Tordifferenz, 2. direkter Vergleich (Punkte, dann Tordifferenz), 3. mehr Tore, 4. Los.</li>
  <li>Finalrunde: Platz 1 und 2 jeder Gruppe spielen über Kreuz das Halbfinale, die anderen spielen um Platz 5, 7 und 9. K.-o.-Spiele ohne Sieger werden per Neunmeterschießen entschieden.</li>
</ul>

<style>
  .rules { list-style: none; margin: 0; padding: 4px 16px; }
  li { padding: 10px 0; border-bottom: 1px solid var(--border); }
  li:last-child { border-bottom: 0; }
</style>
