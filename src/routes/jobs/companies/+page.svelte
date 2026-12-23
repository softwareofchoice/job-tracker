<script lang="ts">
	import { COMPANY_SORT, ORIGIN, SERVICES, formatDay } from '#lib/listings.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const submit = (event: Event & { currentTarget: HTMLSelectElement }) =>
		event.currentTarget.form?.requestSubmit();
	const pageUrl = (page: number) =>
		`/jobs/companies?${new URLSearchParams({
			q: data.search,
			source: data.service,
			sort: data.sort,
			page: String(page)
		})}`;
	const day = (value: string | null) => (value ? formatDay(value) : '–');
</script>

<svelte:head><title>Companies · Job Tracker</title></svelte:head>

<div class="page">
	<p><a href="/jobs">Back to jobs</a></p>
	<h1>Companies</h1>
	<p class="muted">
		The companies each scan checks for jobs. New ones are found and added during scans.
	</p>

	{#if data.config_problem}
		<div class="card notice problem">{data.config_problem}</div>
	{:else}
		<form class="filters" role="search">
			<input
				type="search"
				name="q"
				value={data.search}
				placeholder="Search companies"
				aria-label="Search companies"
			/>
			<select name="source" value={data.service} aria-label="Service" onchange={submit}>
				<option value="">All services</option>
				{#each Object.entries(SERVICES) as [service, label] (service)}
					<option value={service}>{label}</option>
				{/each}
			</select>
			<select name="sort" value={data.sort} aria-label="Sort by" onchange={submit}>
				{#each Object.entries(COMPANY_SORT) as [sort, label] (sort)}
					<option value={sort}>{label}</option>
				{/each}
			</select>
			<button class="button secondary">Search</button>
			<span class="muted">
				{data.total.toLocaleString('en-US')}
				{data.total === 1 ? 'company' : 'companies'}
			</span>
		</form>

		{#if data.companies.length === 0}
			<div class="card empty">
				No companies match. <a href="/jobs/companies">Show all companies</a>
			</div>
		{:else}
			<div class="card">
				<table class="companies">
					<thead>
						<tr><th>Company</th><th>Service</th><th>From</th><th>Found</th><th>Last read</th></tr>
					</thead>
					<tbody>
						{#each data.companies as company (`${company.source}/${company.board}`)}
							<tr>
								<td>
									<a href={company.url} target="_blank" rel="noopener noreferrer">{company.name}</a>
								</td>
								<td>{SERVICES[company.source]}</td>
								<td>{ORIGIN[company.origin]}</td>
								<td>{day(company.added_at)}</td>
								<td>{day(company.last_read_at)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="muted">
				Dates are only recorded for companies found during scans, not for ones that are just in the
				built-in list or your config.
			</p>
		{/if}

		{#if data.pages > 1}
			<nav aria-label="Pages">
				{#if data.page > 1}<a href={pageUrl(data.page - 1)}>Previous</a>{/if}
				<span class="muted">Page {data.page} of {data.pages}</span>
				{#if data.page < data.pages}<a href={pageUrl(data.page + 1)}>Next</a>{/if}
			</nav>
		{/if}
	{/if}

	<h2>JobsPipe</h2>
	{#if data.totals.length}
		<p class="muted">
			Finds companies behind new jobs with your titles. Each job used costs one JobsPipe credit.
		</p>
		<div class="card">
			<table>
				<thead>
					<tr><th>Service</th><th>Jobs used</th><th>New companies</th><th>Last checked</th></tr>
				</thead>
				<tbody>
					{#each data.totals as item (item.source)}
						<tr>
							<td>{SERVICES[item.source]}</td>
							<td>{item.jobs}</td>
							<td>{item.new_companies}</td>
							<td>{formatDay(item.checked_at)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<p class="muted">
			Not used yet. To find more companies, set JOBSPIPE_API_KEY in job-listing-app’s .env and
			restart it, then scan.
		</p>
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
	h2 {
		margin: 1rem 0 0;
		font-size: 1.125rem;
	}
	.muted {
		color: var(--muted);
	}
	.card {
		overflow-x: auto;
	}
	.notice {
		padding: 0.75rem 1rem;
		overflow-wrap: anywhere;
	}
	.problem {
		color: var(--danger);
	}
	.empty {
		padding: 2.5rem 1.5rem;
		text-align: center;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
	.filters input {
		flex: 1 1 14rem;
	}
	.filters select {
		width: auto;
	}
	nav {
		display: flex;
		justify-content: center;
		gap: 1rem;
	}
	table {
		width: 100%;
		border-collapse: collapse;
	}
	.companies {
		min-width: 40rem;
	}
	th,
	td {
		padding: 0.75rem 1rem;
		text-align: left;
	}
	td:first-child {
		overflow-wrap: anywhere;
	}
	th {
		color: var(--muted);
		font-size: 0.875rem;
	}
	tbody tr {
		border-top: 1px solid var(--border);
	}
</style>
