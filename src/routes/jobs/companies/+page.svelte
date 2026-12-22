<script lang="ts">
	import { formatDay } from '#lib/listings.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
</script>

<svelte:head><title>New companies · Job Tracker</title></svelte:head>

<div class="page">
	<p><a href="/jobs">Back to jobs</a></p>
	<h1>New companies</h1>
	{#if data.totals.length}
		<p>
			Companies behind new jobs with your titles, found through JobsPipe. They are added to your
			list by themselves. Each job used costs one JobsPipe credit.
		</p>
		<div class="card">
			<table>
				<thead>
					<tr><th>Service</th><th>Jobs used</th><th>New companies</th><th>Last checked</th></tr>
				</thead>
				<tbody>
					{#each data.totals as item (item.source)}
						<tr>
							<td>{capitalize(item.source)}</td>
							<td>{item.jobs}</td>
							<td>{item.new_companies}</td>
							<td>{formatDay(item.checked_at)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<div class="card empty">
			Nothing yet. Set JOBSPIPE_API_KEY in job-listing-app’s .env and restart it, then choose “Scan
			now”.
		</div>
	{/if}
</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1rem;
	}
	h1 {
		margin: 0;
	}
	.card {
		overflow-x: auto;
	}
	.empty {
		padding: 2.5rem 1.5rem;
		text-align: center;
	}
	table {
		width: 100%;
		border-collapse: collapse;
	}
	th,
	td {
		padding: 0.75rem 1rem;
		text-align: left;
	}
	th {
		color: var(--muted);
		font-size: 0.875rem;
	}
	tbody tr {
		border-top: 1px solid var(--border);
	}
</style>
