<script lang="ts">
  import { onMount } from 'svelte';
  import { DELAY_SHOW_MIN, formatTime } from '../../domain/schedule';
  import type { Snapshot } from '../../domain/types';
  import { clock } from '../format';
  import MatchCard from '../components/MatchCard.svelte';
  import StandingsTable from '../components/StandingsTable.svelte';

  let { snapshot, loadedAt, failed }: { snapshot: Snapshot; loadedAt: number | null; failed: boolean } = $props();
  const live = $derived(!snapshot.started || snapshot.liveIndex === null ? null : snapshot.matches[snapshot.liveIndex]);
  const next = $derived(snapshot.nextIndices.map((i) => snapshot.matches[i]));
  const finalRound = $derived(snapshot.tables.length > 0 && snapshot.tables.every((t) => t.complete));
  const koCards = $derived(
    ['Halbfinale 1', 'Halbfinale 2', 'Spiel um Platz 3', 'Finale']
      .map((r) => snapshot.matches.find((x) => x.group === null && x.round === r))
      .filter((x) => x !== undefined),
  );
  let now = $state(Date.now());

  onMount(() => {
    // Nur im TV-Modus die Grundschrift skalieren, damit auch rem-basierte Komponenten mitwachsen
    document.documentElement.style.fontSize = 'clamp(16px, 1.25vw, 28px)';
    const tick = setInterval(() => (now = Date.now()), 1000);
    // Bildschirm wach halten; geht beim Tab-Wechsel verloren, daher neu anfordern. Fehler egal.
    let lock: { release(): Promise<void> } | undefined;
    const wake = async () => {
      try {
        lock = await (navigator as any).wakeLock?.request('screen');
      } catch {}
    };
    const onVisible = () => document.visibilityState === 'visible' && wake();
    wake();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.documentElement.style.fontSize = '';
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  });
</script>

<div class="tv">
  <div class="bar">
    <strong>{snapshot.settings.name}</strong>
    <span class="num">{clock(now)}</span>
    <span class="muted"><span class="dot" class:off={failed}></span>{loadedAt !== null ? `Stand ${clock(loadedAt)}` : ''}</span>
  </div>
  <div class="cols">
    <div class="left">
      {#if !snapshot.started}
        <section class="card start">
          <p class="muted">Turnierbeginn</p>
          <p class="big">{snapshot.settings.date}</p>
          <p class="big">{formatTime(snapshot.settings.startMinutes)} Uhr</p>
        </section>
      {:else if live}
        <h2 class="section-title">Jetzt</h2>
        {#if snapshot.delay >= DELAY_SHOW_MIN}<p class="delay num">ca. {snapshot.delay} Min. Verzug</p>{/if}
        <MatchCard match={live} live />
      {/if}
      {#if next.length}
        <h2 class="section-title">{snapshot.started ? 'Als Nächstes' : 'Erste Spiele'}</h2>
        <div class="stack">
          {#each next as x (x.nr)}<MatchCard match={x} delay={snapshot.delay} />{/each}
        </div>
      {/if}
    </div>
    <div class="right">
      {#if finalRound}
        {#if snapshot.liveIndex === null && snapshot.matches.length > 0}
          <h2 class="section-title">Endstand</h2>
          <ol class="card ranking">
            {#each snapshot.ranking as team, i}
              <li><span class="place num">{i + 1}.</span><span>{team ?? '–'}</span></li>
            {/each}
          </ol>
        {/if}
        <div class="stack">
          {#each koCards as x (x.nr)}<MatchCard match={x} live={snapshot.started && x.index === snapshot.liveIndex} delay={snapshot.delay} />{/each}
        </div>
      {:else}
        <div class="stack">
          {#each snapshot.tables as t (t.group)}<StandingsTable table={t} />{/each}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border); font-size: 1.1em; }
  .dot { display: inline-block; width: 0.5em; height: 0.5em; margin-right: 0.4em; border-radius: 50%; background: #3ecf6e; }
  .dot.off { background: var(--text-muted); }
  .delay { margin: -4px 0 8px; color: var(--accent-text); }
  .start { margin-top: 16px; text-align: center; }
  .big { margin: 4px 0; font-size: 1.6em; font-weight: 900; }
  .ranking { list-style: none; margin: 0 0 16px; padding: 4px 16px; }
  .ranking li { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); font-weight: 600; }
  .ranking li:last-child { border-bottom: 0; }
  .place { width: 2.2em; color: var(--text-muted); }
  @media (min-width: 900px) {
    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 2em; }
  }
</style>
