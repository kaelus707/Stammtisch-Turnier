<script lang="ts">
  import { DELAY_SHOW_MIN, formatTime } from '../../domain/schedule';
  import type { ScheduledMatch } from '../../domain/types';
  import { myTeam } from '../myTeam.svelte';

  let { semis, final, third, liveIndex, delay = 0 }: {
    semis: ScheduledMatch[];
    final?: ScheduledMatch;
    third?: ScheduledMatch;
    liveIndex: number | null;
    delay?: number;
  } = $props();
</script>

{#snippet box(m: ScheduledMatch)}
  <div class="box" class:live={liveIndex !== null && m.index === liveIndex}>
    <div class="round">
      Spiel {m.nr} · {m.round}
      {#if !m.finished && m.startMinutes !== null}<span class="num">{delay >= DELAY_SHOW_MIN ? '~' + formatTime(m.startMinutes + delay) : formatTime(m.startMinutes)}</span>{/if}
    </div>
    {#each [{ side: m.homeSide, goals: m.homeGoals }, { side: m.awaySide, goals: m.awayGoals }] as { side, goals }}
      <div class="row" class:pending={!side.team} class:mine={side.team === myTeam.name} class:winner={m.winner !== null && m.winner === side.team}>
        <span class="name">{side.label}</span>
        <span class="num">{m.finished ? goals : '–'}</span>
      </div>
    {/each}
    {#if m.penalties && m.finished}<div class="pen num">n. N.</div>{/if}
  </div>
{/snippet}

<div class="bracket">
  <div class="semis">
    {#each semis as m (m.nr)}{@render box(m)}{/each}
  </div>
  <div class="join" aria-hidden="true"><i></i><i></i></div>
  <div class="fin">{#if final}{@render box(final)}{/if}</div>
</div>
{#if third}<div class="third">{@render box(third)}</div>{/if}

<style>
  .bracket { display: grid; grid-template-columns: minmax(0, 1fr) 16px minmax(0, 1fr); align-items: center; }
  .semis, .join { display: grid; grid-template-rows: 1fr 1fr; gap: 16px; align-self: stretch; }
  .semis { align-items: stretch; }
  .fin { min-width: 0; }
  /* Klammer von der Mitte jedes Halbfinals zur Mitte zwischen beiden */
  .join i { position: relative; }
  .join i::before { content: ''; position: absolute; left: 0; right: 0; border: 2px solid var(--border); border-left: 0; }
  .join i:first-child::before { top: 50%; bottom: -9px; border-bottom: 0; }
  .join i:last-child::before { bottom: 50%; top: -9px; border-top: 0; }
  .third { width: calc(50% - 8px); margin: 12px 0 0 auto; }
  .box { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 6px 8px; min-width: 0; }
  .box.live { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
    .round .num { margin-left: 4px; color: var(--accent-text); }
  .round { font-size: 0.68rem; color: var(--text-muted); margin-bottom: 4px; }
  .row { display: flex; justify-content: space-between; gap: 6px; font-size: 0.85rem; color: var(--text-muted); padding: 2px 0; }
  .name { min-width: 0; overflow-wrap: anywhere; hyphens: auto; }
  .row.winner { color: var(--text); font-weight: 800; }
  .row.pending { font-style: italic; }
  .row.mine .name { text-decoration: underline; text-decoration-color: var(--accent-text); text-underline-offset: 3px; }
  .pen { font-family: var(--mono); font-size: 0.7rem; color: var(--text-muted); text-align: right; }
</style>
