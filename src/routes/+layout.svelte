<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const inJobs = $derived(/^\/jobs(\/|$)/.test(page.url.pathname));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header>
	<a class="brand" href="/">Job Tracker</a>
	<nav aria-label="Main">
		<a href="/" aria-current={inJobs ? undefined : 'true'}>Applications</a>
		<a href="/jobs" aria-current={inJobs ? 'true' : undefined}>Find jobs</a>
	</nav>
	<a class="button" href="/applications/new">Add application</a>
</header>

<main>{@render children()}</main>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		padding: 0.75rem max(1rem, calc((100% - 70rem) / 2));
		background: var(--surface);
		border-bottom: 1px solid var(--border);
	}
	.brand {
		color: inherit;
		font-size: 1.125rem;
		font-weight: 700;
		text-decoration: none;
	}
	nav {
		display: flex;
		gap: 1.25rem;
		margin-right: auto;
	}
	nav a {
		text-decoration: none;
	}
	nav a[aria-current] {
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 0.375rem;
	}
	main {
		max-width: 72rem;
		margin: 0 auto;
		padding: 1.5rem 1rem 3rem;
	}
</style>
