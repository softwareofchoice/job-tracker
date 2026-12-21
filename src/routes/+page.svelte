<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const formatDate = (date: string) =>
		new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
			dateStyle: 'medium',
			timeZone: 'UTC'
		});
</script>

<svelte:head><title>Job Tracker</title></svelte:head>

<h1>Applications</h1>

{#if data.total === 0}
	<div class="card empty">
		<p>No applications yet.</p>
		<a class="button" href="/applications/new">Add your first application</a>
	</div>
{:else}
	<form class="filters" role="search">
		<input
			type="search"
			name="q"
			value={data.search}
			placeholder="Search job title or company"
			aria-label="Search job title or company"
		/>
		<select
			name="sort"
			value={data.sort}
			aria-label="Sort by"
			onchange={(event) => event.currentTarget.form?.requestSubmit()}
		>
			<option value="newest">Newest first</option>
			<option value="oldest">Oldest first</option>
			<option value="company">Company</option>
			<option value="title">Job title</option>
		</select>
		<button class="button secondary">Search</button>
		<span class="count">{data.applications.length} of {data.total}</span>
	</form>

	{#if data.applications.length === 0}
		<div class="card empty">
			<p>No applications match “{data.search}”.</p>
			<a href="/">Clear search</a>
		</div>
	{:else}
		<div class="card scroll">
			<table>
				<thead>
					<tr>
						<th>Job title</th>
						<th>Company</th>
						<th>Applied</th>
						<th>Posting</th>
						<th>Application</th>
						<th>Resume</th>
					</tr>
				</thead>
				<tbody>
					{#each data.applications as app (app.id)}
						<tr>
							<td><a class="title" href="/applications/{app.id}">{app.job_title}</a></td>
							<td>{app.company_name}</td>
							<td class="nowrap">{formatDate(app.applied_on)}</td>
							<td>
								{#if app.url}
									<a href={app.url} target="_blank" rel="noopener noreferrer">
										{new URL(app.url).hostname.replace(/^www\./, '')}
									</a>
								{:else}–{/if}
							</td>
							{#each [{ kind: 'application', name: app.application_file }, { kind: 'resume', name: app.resume_file }] as file (file.kind)}
								<td>
									{#if file.name}
										<a
											href="/applications/{app.id}/files/{file.kind}"
											target="_blank"
											rel="noopener">{file.name}</a
										>
									{:else}–{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
{/if}

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}
	.filters input {
		flex: 1 1 14rem;
	}
	.filters select {
		width: auto;
	}
	.count {
		color: var(--muted);
	}
	.empty {
		display: grid;
		justify-items: center;
		gap: 1rem;
		padding: 3rem 1.5rem;
	}
	.scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		min-width: 46rem;
		border-collapse: collapse;
	}
	th,
	td {
		padding: 0.75rem 1rem;
		text-align: left;
		vertical-align: top;
		overflow-wrap: anywhere;
	}
	th {
		color: var(--muted);
		font-size: 0.875rem;
		white-space: nowrap;
	}
	tbody tr {
		border-top: 1px solid var(--border);
	}
	.title {
		font-weight: 600;
	}
	.nowrap {
		white-space: nowrap;
	}
</style>
