<script lang="ts">
  import type { TeamStats } from '../../domain/types';

  let { stats: s }: { stats: TeamStats } = $props();
  const de = (x: number) => x.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
</script>

<h2 class="section-title">Statistik</h2>
<ul class="card stats">
  <li><span class="muted">Meiste Tore</span> {s.mostGoals.teams.join(', ')} ({s.mostGoals.goals})</li>
  <li><span class="muted">Beste Abwehr</span> {s.bestDefense.teams.join(', ')} ({de(s.bestDefense.perGame)} Gegentore pro Spiel)</li>
  {#if s.biggestWin}
    {@const w = s.biggestWin}
    <li><span class="muted">Höchster Sieg</span> Spiel {w.nr}: {w.winner} {w.winnerGoals}:{w.loserGoals} {w.loser}</li>
  {/if}
  <li><span class="muted">Tore gesamt</span> {s.totalGoals} · Ø {de(s.avgGoals)} pro Spiel</li>
</ul>

<style>
  .stats { list-style: none; margin: 0; padding: 4px 16px; }
  li { padding: 10px 0; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 2px; }
  li:last-child { border-bottom: 0; }
</style>
