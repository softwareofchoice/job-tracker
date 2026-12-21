<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} · Job Tracker</title></svelte:head>

<h1>{page.error?.message ?? 'Something went wrong'}</h1>
<p><a href="/">Back to applications</a></p>
