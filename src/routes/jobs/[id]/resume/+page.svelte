<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { enhance } from '$app/forms';
	import { refreshAll } from '$app/navigation';
	import { formatDay, trackUrl } from '#lib/listings.js';
	import { describeEntry, entriesWithBullets } from '#lib/rounder.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const { job, status, resume } = $derived(data);
	const running = $derived(resume?.status === 'running');
	const entries = $derived(resume ? entriesWithBullets(resume) : []);
	let changed = $state(false);

	$effect(() => {
		if (!running) return;
		const timer = setInterval(refreshAll, 3000);
		return () => clearInterval(timer);
	});

	// The default would clear the ticks that were just saved.
	const save: Parameters<typeof enhance>[1] = () => {
		return async ({ update, result }) => {
			await update({ reset: false });
			if (result.type === 'success') changed = false;
		};
	};
</script>

<svelte:head><title>Resume for {job.title} · Job Tracker</title></svelte:head>

<div class="page">
	<p><a href="/jobs/{job.id}">Back to the job</a></p>
	<h1>Resume for {job.title}</h1>
	<p class="muted">{job.company}</p>

	{#if status.problem}<p class="problem">{status.problem}</p>{/if}
	{#if resume?.problem}<p class="problem">{resume.problem}</p>{/if}

	{#if running}
		<p role="status">
			Comparing your resume with the posting. This usually takes a minute or two, or longer with a
			local model.
		</p>
		<noscript><p>Reload this page to see the result.</p></noscript>
	{:else}
		{#if !entries.length}
			<p>
				This compares {status.resume ?? 'your resume'} with the posting and suggests which bullet points
				to leave out for each organization. It never rewrites anything, and you can change every choice.
				{#if status.provider === 'anthropic'}
					Your resume and the posting are sent to Anthropic.
				{/if}
			</p>
		{/if}
		{#if resume?.outdated}
			<p class="warning">Your resume has changed since this was made. Tailor it again to use it.</p>
		{/if}
		<form method="POST" action="?/tailor" {@attach fromAction(enhance)}>
			<button class={['button', entries.length && 'secondary']} disabled={!!status.problem}>
				{entries.length ? 'Tailor again' : 'Tailor my resume'}
			</button>
			{#if entries.length}<span class="muted">Replaces the choices below.</span>{/if}
		</form>
	{/if}

	{#if resume && entries.length && !running}
		<section class="card">
			<h2>Tailored resume</h2>
			<p class={resume.pages > resume.page_limit ? 'warning' : undefined}>
				{resume.pages}
				{resume.pages === 1 ? 'page' : 'pages'}.
				{#if resume.pages > resume.page_limit}
					The guidelines suggest {resume.page_limit} for your years of experience. Untick more bullet points
					to shorten it.
				{/if}
			</p>
			{#if resume.missing_words.length}
				<p class="warning">
					These words from your resume are not in the tailored one, so check it before you send it:
					{resume.missing_words.slice(0, 30).join(', ')}{resume.missing_words.length > 30
						? ` and ${resume.missing_words.length - 30} more`
						: ''}.
				</p>
			{/if}
			{#if changed}<p class="warning">Save your choices below to update these files.</p>{/if}
			<div class="actions">
				<a class="button" href="/jobs/{job.id}/resume/pdf" target="_blank" rel="noopener">Open PDF</a>
				<a class="button secondary" href="/jobs/{job.id}/resume/docx" download>Download Word file</a>
				<a class="button secondary" href="{trackUrl(job)}&tailored={resume.id}">
					Track this job with this resume
				</a>
			</div>
			{#if resume.finished_at}
				<p class="muted">Made with {resume.made_by} on {formatDay(resume.finished_at)}.</p>
			{/if}
		</section>

		{#key resume.finished_at}
			<form
				class="choices"
				method="POST"
				action="?/choose"
				onchange={() => (changed = true)}
				{@attach fromAction(enhance, () => save)}
			>
				<h2>Bullet points</h2>
				<p class="muted">Ticked ones are in the resume, the most useful for this job first.</p>
				<input type="hidden" name="resume" value={resume.id} />
				{#each entries as entry, i (i)}
					<fieldset class="card">
						<legend>{describeEntry(entry)} <span class="muted">{entry.dates}</span></legend>
						{#each entry.bullets as bullet (bullet.id)}
							<label>
								<input type="hidden" name="shown" value={bullet.id} />
								<input
									type="checkbox"
									name="keep"
									value={bullet.id}
									checked={!bullet.removed}
									aria-describedby="reason-{bullet.id}"
								/>
								<span>
									<span class="text">{bullet.text}</span>
									<span class="muted reason" id="reason-{bullet.id}">
										{#if bullet.score !== null}{bullet.score} out of 100.{/if}
										{bullet.reason}
									</span>
								</span>
							</label>
						{/each}
					</fieldset>
				{/each}
				<div class="actions">
					<button class="button">Save choices</button>
					{#if form?.saved && !changed}<span role="status">Saved.</span>{/if}
				</div>
			</form>
		{/key}
	{/if}
</div>

<style>
	.page,
	section,
	.choices {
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
	h2 {
		margin: 0;
	}
	h2 {
		font-size: 1.125rem;
	}
	.muted {
		color: var(--muted);
	}
	.problem {
		color: var(--danger);
	}
	.warning {
		color: var(--warn);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
	fieldset {
		display: grid;
		gap: 0.75rem;
		min-width: 0;
		margin: 0;
		padding: 0.75rem 1.25rem 1.25rem;
	}
	legend {
		padding: 0 0.25rem;
		font-weight: 600;
	}
	legend .muted {
		font-weight: 400;
	}
	label {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.75rem;
		align-items: start;
		cursor: pointer;
	}
	label input {
		margin-top: 0.3rem;
	}
	.reason {
		display: block;
		font-size: 0.875rem;
	}
	label:has(input:not(:checked, [type='hidden'])) .text {
		color: var(--muted);
		text-decoration: line-through;
	}
</style>
