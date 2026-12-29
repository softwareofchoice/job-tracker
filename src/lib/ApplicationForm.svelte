<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { fromAction } from 'svelte/attachments';
	import { enhance } from '$app/forms';
	import {
		ACCEPT,
		MAX_FILE_MB,
		type Application,
		type ApplicationFields,
		type FieldErrors,
		type FileKind
	} from '#lib/types.js';

	interface Props {
		application?: Application;
		/** Starting values: a prefilled link, or a rejected submission when JavaScript is off. */
		initial?: ApplicationFields;
		errors?: FieldErrors;
		action?: string;
		/** Offers to attach the resume that resume-rounder made for this job. */
		tailored?: boolean;
	}
	let { application, initial, errors = {}, action, tailored }: Props = $props();

	let fields = $state(
		untrack(() => ({
			job_title: '',
			company_name: '',
			applied_on: '',
			url: '',
			...application,
			...initial
		}))
	);
	let saving = $state(false);
	let tooLarge = $state<Partial<Record<FileKind, boolean>>>({});

	onMount(() => {
		// Set in the browser so "today" follows the user's time zone, not the server's.
		if (!application && !fields.applied_on) {
			const now = new Date();
			now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
			fields.applied_on = now.toISOString().slice(0, 10);
		}
	});

	const submit: Parameters<typeof enhance>[1] = () => {
		saving = true;
		return async ({ update }) => {
			await update({ reset: false });
			saving = false;
		};
	};

	function checkSize(kind: FileKind, input: HTMLInputElement) {
		tooLarge[kind] = (input.files?.[0]?.size ?? 0) > MAX_FILE_MB * 1024 * 1024;
	}
</script>

{#snippet textField(
	name: keyof ApplicationFields,
	label: string,
	type: string,
	required: boolean,
	placeholder?: string
)}
	<div class="field">
		<label for={name}>{label}{#if !required}<span class="hint">(optional)</span>{/if}</label>
		<input
			id={name}
			{name}
			{type}
			{required}
			{placeholder}
			bind:value={fields[name]}
			aria-invalid={errors[name] ? 'true' : undefined}
			aria-describedby={errors[name] ? `${name}-error` : undefined}
		/>
		{#if errors[name]}<p class="error" id="{name}-error">{errors[name]}</p>{/if}
	</div>
{/snippet}

{#snippet fileField(kind: FileKind, label: string)}
	{const name = $derived(`${kind}_file` as const)}
	{const current = $derived(application?.[name])}
	{const message = $derived(
		tooLarge[kind] ? `Must be ${MAX_FILE_MB} MB or smaller` : errors[name]
	)}
	<div class="field">
		<label for={name}>{label}<span class="hint">(optional)</span></label>
		{#if application && current}
			<p class="current">
				<a href="/applications/{application.id}/files/{kind}" target="_blank" rel="noopener">
					{current}
				</a>
				<label><input type="checkbox" name="remove_{kind}" /> Remove</label>
			</p>
		{/if}
		{#if kind === 'resume' && tailored}
			<p class="current">
				<label>
					<input type="checkbox" name="use_tailored" checked /> Attach the tailored resume
				</label>
			</p>
		{/if}
		<input
			id={name}
			{name}
			type="file"
			accept={ACCEPT[kind].join(',')}
			onchange={(event) => checkSize(kind, event.currentTarget)}
			aria-invalid={message ? 'true' : undefined}
			aria-describedby="{name}-hint{message ? ` ${name}-error` : ''}"
		/>
		<p class="hint" id="{name}-hint">
			{ACCEPT[kind].join(', ')} up to {MAX_FILE_MB} MB.{current
				? ' Replaces the current file.'
				: kind === 'resume' && tailored
					? ' Used instead of the tailored resume.'
					: ''}
		</p>
		{#if message}<p class="error" id="{name}-error">{message}</p>{/if}
	</div>
{/snippet}

<form
	class="card"
	method="POST"
	{action}
	enctype="multipart/form-data"
	{@attach fromAction(enhance, () => submit)}
>
	{@render textField('job_title', 'Job title', 'text', true)}
	{@render textField('company_name', 'Company', 'text', true)}
	{@render textField('applied_on', 'Application date', 'date', true)}
	{@render textField('url', 'Application URL', 'url', false, 'https://')}
	{@render fileField('posting', 'Job posting PDF')}
	{@render fileField('resume', 'Resume used')}

	<div class="actions">
		<button class="button" disabled={saving || tooLarge.posting || tooLarge.resume}>
			{saving ? 'Saving…' : 'Save application'}
		</button>
		<a href="/">Cancel</a>
	</div>
</form>

<style>
	form {
		display: grid;
		gap: 1.25rem;
		padding: 1.5rem;
	}
	.field {
		display: grid;
		gap: 0.375rem;
		min-width: 0;
	}
	.field > label {
		font-weight: 600;
	}
	.hint {
		color: var(--muted);
		font-size: 0.875rem;
		font-weight: 400;
	}
	.field > label .hint {
		margin-left: 0.375rem;
	}
	.current {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		overflow-wrap: anywhere;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 1.25rem;
	}
</style>
