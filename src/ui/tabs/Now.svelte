<script lang="ts">
  import { restLabel } from '../../domain/rest';
  import { DELAY_SHOW_MIN, formatTime } from '../../domain/schedule';
  import type { Snapshot } from '../../domain/types';
  import MatchCard from '../components/MatchCard.svelte';
  import RestList from '../components/RestList.svelte';
  import { myTeam } from '../myTeam.svelte';

  let { snapshot, onShowFinal }: { snapshot: Snapshot; onShowFinal: () => void } = $props();
  const live = $derived(!snapshot.started || snapshot.liveIndex === null ? null : snapshot.matches[snapshot.liveIndex]);
  const next = $derived(snapshot.nextIndices.map((i) => snapshot.matches[i]));
  const mine = $derived(snapshot.rest.find((e) => e.team === myTeam.name));
  const mineVisible = $derived(
    [live, ...next].some((m) => m && (m.homeSide.team === myTeam.name || m.awaySide.team === myTeam.name)),
  );
  const last = $derived(snapshot.lastIndex === null ? null : snapshot.matches[snapshot.lastIndex]);
</script>

{#if snapshot.matches.length === 0}
  <p class="muted empty">Keine Spiele gefunden.</p>
{:else}
{#if snapshot.started && mine && !mineVisible}
  <p class="card mine">Dein Team: <strong>{mine.team}</strong> · {restLabel(mine)}</p>
{/if}
{#if !snapshot.started}
  <section class="card champion">
    <p class="muted">Turnierbeginn</p>
    <p class="name">{snapshot.settings.date}</p>
    <p class="when">{formatTime(snapshot.settings.startMinutes)} Uhr</p>
  </section>
{:else if live}
  <h2 class="section-title">Jetzt</h2>
  {#if snapshot.delay >= DELAY_SHOW_MIN}<p class="delay num">ca. {snapshot.delay} Min. Verzug</p>{/if}
  <MatchCard match={live} live />
{:else}
  <section class="card champion">
    <p class="muted">Turniersieger</p>
    <p class="name">{snapshot.champion ?? 'steht noch nicht fest'}</p>
    <button class="btn" onclick={onShowFinal}>Zum Endstand</button>
  </section>
{/if}

{#if next.length}
  <h2 class="section-title">{snapshot.started ? 'Als Nächstes' : 'Erste Spiele'}</h2>
  <div class="stack">
    {#each next as x (x.nr)}<MatchCard match={x} delay={snapshot.delay} />{/each}
  </div>
{/if}

{#if live}
  <h2 class="section-title">Pausen</h2>
  <RestList entries={snapshot.rest} />
{/if}

{#if last}
  <h2 class="section-title">Letztes Ergebnis</h2>
  <MatchCard match={last} />
{/if}
{/if}

<style>
  .delay { margin: -4px 0 8px; font-size: 0.85rem; color: var(--accent-text); }
  .mine { margin: 16px 0 0; padding: 10px 16px; font-size: 0.9rem; border-color: var(--accent); }
  .empty { text-align: center; margin-top: 48px; }
  .champion {
    margin-top: 16px;
    text-align: center;
    padding: 28px 16px;
    background: linear-gradient(160deg, var(--accent), #7a0309);
    border: 0;
  }
  .champion .muted { color: rgba(255, 255, 255, 0.85); margin: 0; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.8rem; }
  .name { font-size: 1.6rem; font-weight: 900; margin: 6px 0 18px; overflow-wrap: anywhere; }
  .when { margin: 0; font-weight: 700; }
  .champion .btn { background: #fff; color: #7a0309; }
</style>
