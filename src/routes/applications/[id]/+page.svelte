<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { enhance } from '$app/forms';
	import ApplicationForm from '#lib/ApplicationForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const confirmDelete: Parameters<typeof enhance>[1] = ({ cancel }) => {
		if (!confirm('Delete this application and its files? This cannot be undone.')) cancel();
	};
</script>

<svelte:head><title>Edit application · Job Tracker</title></svelte:head>

<div class="narrow">
	<h1>Edit application</h1>
	{#key data.application.id}
		<ApplicationForm
			application={data.application}
			submitted={form?.fields}
			errors={form?.errors}
			action="?/save"
		/>
	{/key}

	<form
		method="POST"
		action="?/delete"
		{@attach fromAction(enhance, () => confirmDelete)}
	>
		<button class="button danger">Delete application</button>
	</form>
</div>
