<script lang="ts">
  import type { Snapshot } from '../../domain/types';
  import Bracket from '../components/Bracket.svelte';
  import MatchCard from '../components/MatchCard.svelte';
  import { PAST_WINNERS } from '../../data/history';

  let { snapshot }: { snapshot: Snapshot } = $props();
  const ko = $derived(snapshot.matches.filter((x) => x.group === null));
  const find = (round: string) => ko.find((x) => x.round === round);
  const semis = $derived(['Halbfinale 1', 'Halbfinale 2'].map(find).filter((x) => x !== undefined));
  const finalMatch = $derived(find('Finale'));
  const placements = $derived(ko.filter((x) => !/^Halbfinale [12]$|^Finale$|^Spiel um Platz 3$/.test(x.round)));
</script>

{#if snapshot.liveIndex === null && snapshot.matches.length > 0}
  <h2 class="section-title">Endstand</h2>
  <ol class="card ranking">
    {#each snapshot.ranking as team, i}
      <li class:podium={i < 3}>
        <span class="place num">{i + 1}.</span>
        <span>{team ?? '–'}</span>
      </li>
    {/each}
  </ol>
{/if}

{#if placements.length}
  <h2 class="section-title">Platzierungsspiele</h2>
  <div class="stack">
    {#each placements as x (x.nr)}<MatchCard match={x} live={snapshot.started && x.index === snapshot.liveIndex} delay={snapshot.delay} />{/each}
  </div>
{/if}

{#if semis.length || finalMatch}
  <h2 class="section-title">Turnierbaum</h2>
  <Bracket {semis} final={finalMatch} third={find('Spiel um Platz 3')} liveIndex={snapshot.started ? snapshot.liveIndex : null} delay={snapshot.delay} />
{/if}

{#if PAST_WINNERS.length > 0}
  <h2 class="section-title">Bisherige Sieger</h2>
  <ul class="card ranking">
    {#each PAST_WINNERS as w}
      <li>{w.year} – {w.team}</li>
    {/each}
  </ul>
{/if}

<style>
  .ranking { list-style: none; margin: 0; padding: 4px 16px; }
  .ranking li { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); font-weight: 600; }
  .ranking li:last-child { border-bottom: 0; }
  .place { width: 2.2em; color: var(--text-muted); }
  .podium { font-size: 1.05rem; }
  .podium .place { color: var(--accent-text); font-weight: 800; }
</style>
