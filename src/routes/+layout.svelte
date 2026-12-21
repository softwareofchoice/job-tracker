<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header>
	<a class="brand" href="/">Job Tracker</a>
	<a class="button" href="/applications/new">Add application</a>
</header>

<main>{@render children()}</main>

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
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
	main {
		max-width: 72rem;
		margin: 0 auto;
		padding: 1.5rem 1rem 3rem;
	}
</style>
