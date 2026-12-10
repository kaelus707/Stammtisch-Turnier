<script lang="ts">
  import { DELAY_SHOW_MIN, formatTime } from '../../domain/schedule';
  import type { ScheduledMatch } from '../../domain/types';
  import { myTeam } from '../myTeam.svelte';
  import LiveBadge from './LiveBadge.svelte';

  let { match, live = false, delay = 0 }: { match: ScheduledMatch; live?: boolean; delay?: number } = $props();
  const late = $derived(delay >= DELAY_SHOW_MIN && !live && !match.finished && match.startMinutes !== null);
  const time = $derived(
    match.startMinutes === null ? null : `${late ? '~' : ''}${formatTime(match.startMinutes + (late ? delay : 0))} Uhr`,
  );
</script>

<article class="card match" class:live class:done={match.finished && !live}>
  <div class="meta">
    {#if live}<LiveBadge />{/if}
    <span><span class="nr">Spiel {match.nr}</span> · {match.round}</span>
    {#if time}<span class="time num">{live ? `Spielstart geplant: ${time}` : time}</span>{/if}
    {#if late}<span class="planned num">geplant {formatTime(match.startMinutes)}</span>{/if}
  </div>
  <div class="teams">
    <span class="team home" class:pending={!match.homeSide.team} class:mine={match.homeSide.team === myTeam.name} class:winner={match.winner !== null && match.winner === match.homeSide.team}>{match.homeSide.label}</span>
    <span class="score num">{match.finished ? `${match.homeGoals}:${match.awayGoals}` : '–'}</span>
    <span class="team away" class:pending={!match.awaySide.team} class:mine={match.awaySide.team === myTeam.name} class:winner={match.winner !== null && match.winner === match.awaySide.team}>{match.awaySide.label}</span>
  </div>
  {#if match.penalties && match.finished}<p class="pen num">n. N.</p>{/if}
  {#if match.undecided}<p class="hint">Unentschieden – Sieger unbestimmt</p>{/if}
</article>

<style>
  .match.live { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
  .match.done .team { color: var(--text-muted); }
  .match.done .winner { color: var(--text); }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 0.78rem; color: var(--text-muted); }
  .nr { color: #fff; }
  .time { margin-left: auto; color: var(--accent-text); }
  .planned { margin-left: auto; font-size: 0.7rem; }
  .teams { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; margin-top: 10px; }
  .team { font-size: clamp(0.875rem, 3.9vw, 1rem); font-weight: 700; overflow-wrap: break-word; hyphens: auto; min-width: 0; }
  .home { text-align: right; }
  .live .team { font-size: clamp(1rem, 4.4vw, 1.15rem); }
  .pending { color: var(--text-muted); font-weight: 500; font-style: italic; }
  .winner { color: var(--text); }
  .team.mine { text-decoration: underline; text-decoration-color: var(--accent-text); text-underline-offset: 3px; }
  .score { min-width: 2.6em; text-align: center; font-size: 1.2rem; font-weight: 800; }
  .live .score { font-size: 1.5rem; }
  .pen { margin: 2px 0 0; text-align: center; font-family: var(--mono); font-size: 0.7rem; color: var(--text-muted); }
  .hint { margin: 8px 0 0; font-size: 0.8rem; color: var(--accent-text); }
</style>
