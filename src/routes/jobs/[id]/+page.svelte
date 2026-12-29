<script lang="ts">
	import HideButton from '#lib/HideButton.svelte';
	import { describeJob, formatDay, trackUrl } from '#lib/listings.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const job = $derived(data.job);
	const scores = $derived([
		['Title', job.title_score],
		['Skills', job.skills_score],
		['Experience', job.experience_score],
		['Preferences', job.preferences_score]
	]);
</script>

<svelte:head><title>{job.title} · Job Tracker</title></svelte:head>

{#snippet list(heading: string, items: string[] | null)}
	{#if items?.length}
		<h3>{heading}</h3>
		<ul>
			{#each items as item, i (i)}<li>{item}</li>{/each}
		</ul>
	{/if}
{/snippet}

<div class="page">
	<p><a href="/jobs">Back to jobs</a></p>
	<h1>{job.title}</h1>
	<p class="muted">{describeJob(job)}</p>
	{#if !job.active}
		<p class="problem">This job has closed or no longer matches your settings.</p>
	{/if}

	<div class="actions">
		<a class="button" href={job.url} target="_blank" rel="noopener noreferrer">View posting</a>
		<a class="button secondary" href="/jobs/{job.id}/resume">Tailor my resume</a>
		<a class="button secondary" href={trackUrl(job)}>Track this job</a>
		<HideButton id={job.id} hidden={job.hidden} action="?/hide" />
	</div>

	{#if job.fit !== null}
		<section class="card">
			<h2>Fit: {job.fit} out of 100</h2>
			<p>{job.summary}</p>
			<dl>
				{#each scores as [label, score] (label)}
					<div><dt>{label}</dt><dd>{score}</dd></div>
				{/each}
			</dl>
			{@render list('Where you fit', job.strengths)}
			{@render list('Possible gaps', job.gaps)}
			{#if job.ranked_at}
				<p class="muted">Ranked by {job.ranked_by} on {formatDay(job.ranked_at)}.</p>
			{/if}
		</section>
	{/if}

	<section class="card">
		<h2>Description</h2>
		<div class="description">{job.description}</div>
	</section>
</div>

<style>
	.page,
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1rem;
		overflow-wrap: anywhere;
	}
	section {
		gap: 0.75rem;
		padding: 1.25rem;
	}
	h1,
	h2,
	h3 {
		margin: 0;
	}
	h2 {
		font-size: 1.125rem;
	}
	h3 {
		font-size: 1rem;
	}
	.muted,
	dt {
		color: var(--muted);
	}
	.problem {
		color: var(--danger);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		margin: 0;
	}
	dt {
		font-size: 0.875rem;
	}
	dd {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
	}
	ul {
		margin: 0;
		padding-left: 1.25rem;
	}
	.description {
		white-space: pre-line;
	}
</style>
