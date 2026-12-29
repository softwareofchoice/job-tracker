<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { enhance } from '$app/forms';
	import { refreshAll } from '$app/navigation';
	import HideButton from '#lib/HideButton.svelte';
	import { SHOW, SORT, describeJob, describeScan, trackUrl, type Show } from '#lib/listings.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const scan = $derived(data.status.scan);
	const scanning = $derived(scan?.status === 'running');
	// Kept in form addresses, so the same list is shown afterwards without JavaScript too.
	const query = $derived(new URLSearchParams({ show: data.show, sort: data.sort, q: data.search }));

	$effect(() => {
		if (!scanning) return;
		const timer = setInterval(refreshAll, 5000);
		return () => clearInterval(timer);
	});

	const band = (fit: number) => (fit >= 70 ? 'high' : fit >= 50 ? 'medium' : 'low');
</script>

<svelte:head><title>Find jobs · Job Tracker</title></svelte:head>

<div class="top">
	<h1>Find jobs</h1>
	<a href="/jobs/companies">Companies</a>
	<form method="POST" action="?/rank&{query}" {@attach fromAction(enhance)}>
		<button
			class="button secondary"
			disabled={scanning}
			title="Ranks jobs without an up-to-date score. Does not look for new jobs."
		>
			{scanning && scan?.rank_only ? 'Ranking…' : 'Rank saved jobs'}
		</button>
	</form>
	<form method="POST" action="?/scan&{query}" {@attach fromAction(enhance)}>
		<button class="button" disabled={scanning}>
			{scanning && !scan?.rank_only ? 'Scanning…' : 'Scan now'}
		</button>
	</form>
</div>

{#if data.status.config_problem}
	<div class="card notice problem">{data.status.config_problem}</div>
{/if}

{#if scan}
	<div class="card notice">
		{describeScan(scan)}
		{#if scan.problems.length}
			<ul class="problem">
				{#each scan.problems as problem, i (i)}<li>{problem}</li>{/each}
			</ul>
		{/if}
	</div>
{/if}

<nav aria-label="Jobs">
	{#each Object.entries(SHOW) as [show, label] (show)}
		<a href="/jobs?show={show}&sort={data.sort}" aria-current={show === data.show ? 'page' : undefined}>
			{label}{show === ('new' satisfies Show) ? ` (${data.status.new_jobs})` : ''}
		</a>
	{/each}
</nav>

{#if data.show === 'new'}
	<p class="muted">Found in the last 24 hours.</p>
{:else if data.show === 'closed'}
	<p class="muted">Closed, or no longer matching your settings.</p>
{/if}

<form class="filters" role="search">
	<input
		type="search"
		name="q"
		value={data.search}
		placeholder="Search title, company or location"
		aria-label="Search title, company or location"
	/>
	<select
		name="sort"
		value={data.sort}
		aria-label="Sort by"
		onchange={(event) => event.currentTarget.form?.requestSubmit()}
	>
		{#each Object.entries(SORT) as [sort, label] (sort)}
			<option value={sort}>{label}</option>
		{/each}
	</select>
	<input type="hidden" name="show" value={data.show} />
	<button class="button secondary">Search</button>
	<span class="muted">
		{#if data.total > data.jobs.length}
			{data.sort === 'newest' ? 'Newest' : 'Best'} {data.jobs.length} of {data.total} jobs
		{:else}
			{data.total} {data.total === 1 ? 'job' : 'jobs'}
		{/if}
	</span>
</form>

{#if data.jobs.length === 0}
	<div class="card empty">
		{#if data.search || data.show !== 'open'}
			{data.show === 'new' && !data.search ? 'Nothing new in the last 24 hours.' : 'No jobs here.'}
			<a href="/jobs">Show all open jobs</a>
		{:else if !scan}
			No jobs yet. Choose “Scan now” to search the company boards.
		{:else}
			No jobs match your settings. Try more titles, a longer max_age_days or a lower
			min_title_match in job-listing-app’s config.yaml.
		{/if}
	</div>
{/if}

<ol>
	{#each data.jobs as job (job.id)}
		<li class="card">
			<div class="fit">
				{#if job.fit === null}
					Not ranked
				{:else}
					<strong class={band(job.fit)}>{job.fit}</strong> fit
				{/if}
			</div>
			<div class="body">
				<h2><a href="/jobs/{job.id}">{job.title}</a></h2>
				<p class="muted">{describeJob(job)}</p>
				{#if job.summary}<p>{job.summary}</p>{/if}
				{#if job.matched_skills.length}
					<p class="skills">
						{#each job.matched_skills as skill (skill)}<span>{skill}</span>{/each}
					</p>
				{/if}
			</div>
			<div class="actions">
				<a class="button secondary" href={trackUrl(job)}>Track this job</a>
				{#if data.show !== 'closed'}
					<HideButton id={job.id} hidden={job.hidden} action="?/hide&{query}" />
				{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		margin-bottom: 1rem;
	}
	h1 {
		margin: 0 auto 0 0;
	}
	h2 {
		margin: 0;
		font-size: 1.125rem;
	}
	.notice {
		margin-bottom: 1rem;
		padding: 0.75rem 1rem;
		overflow-wrap: anywhere;
	}
	.notice ul {
		margin: 0.5rem 0 0;
		padding-left: 1.25rem;
	}
	.problem {
		color: var(--danger);
	}
	.muted {
		color: var(--muted);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
		margin-bottom: 1rem;
		border-bottom: 1px solid var(--border);
	}
	nav a {
		padding: 0.5rem 0;
		text-decoration: none;
	}
	nav a[aria-current] {
		border-bottom: 2px solid currentColor;
		font-weight: 600;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin: 1rem 0;
	}
	.filters input {
		flex: 1 1 14rem;
	}
	.filters select {
		width: auto;
	}
	.empty {
		padding: 2.5rem 1.5rem;
		text-align: center;
	}
	ol {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li.card {
		display: grid;
		grid-template-columns: 4rem minmax(0, 1fr) auto;
		gap: 1rem;
		padding: 1rem;
	}
	.fit {
		display: grid;
		align-content: start;
		justify-items: center;
		color: var(--muted);
		font-size: 0.875rem;
		text-align: center;
	}
	strong {
		font-size: 1.75rem;
		line-height: 1.2;
	}
	.high {
		color: var(--accent);
	}
	.medium {
		color: var(--warn);
	}
	.body {
		display: grid;
		gap: 0.375rem;
		align-content: start;
		overflow-wrap: anywhere;
	}
	.skills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
	}
	.skills span {
		padding: 0 0.5rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		font-size: 0.875rem;
	}
	.actions {
		display: grid;
		gap: 0.25rem;
		align-content: start;
		justify-items: center;
	}

	@media (max-width: 40rem) {
		li.card {
			grid-template-columns: 3.5rem minmax(0, 1fr);
		}
		.actions {
			display: flex;
			grid-column: 2;
			align-items: center;
			gap: 1rem;
		}
	}
</style>
