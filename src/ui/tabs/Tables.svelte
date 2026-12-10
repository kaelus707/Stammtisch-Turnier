<script lang="ts">
  import type { Snapshot } from '../../domain/types';
  import Stats from '../components/Stats.svelte';
  import Rules from '../components/Rules.svelte';
  import StandingsTable from '../components/StandingsTable.svelte';

  let { snapshot }: { snapshot: Snapshot } = $props();
</script>

<div class="tables">
  {#each snapshot.tables as t (t.group)}<StandingsTable table={t} />{/each}
</div>

{#if snapshot.stats}<Stats stats={snapshot.stats} />{/if}

<Rules settings={snapshot.settings} />

<style>
  .tables { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin-top: 16px; }
</style>
