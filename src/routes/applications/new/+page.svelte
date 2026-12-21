<script lang="ts">
	import ApplicationForm from '#lib/ApplicationForm.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Add application · Job Tracker</title></svelte:head>

<div class="narrow">
	<h1>Add application</h1>
	<ApplicationForm submitted={form?.fields} errors={form?.errors} />
</div>
