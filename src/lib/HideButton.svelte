<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { enhance } from '$app/forms';

	let { id, hidden, action }: { id: number; hidden: boolean; action: string } = $props();
</script>

<form method="POST" {action} {@attach fromAction(enhance)}>
	<input type="hidden" name="id" value={id} />
	<button name="hidden" value={String(!hidden)}>{hidden ? 'Unhide' : 'Hide'}</button>
</form>

<style>
	button {
		padding: 0.25rem;
		border: 0;
		background: none;
		color: var(--muted);
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}
</style>
