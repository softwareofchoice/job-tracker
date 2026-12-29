import { expect, test } from 'vitest';
import { describeEntry, removedIds } from './rounder.js';

test('unticked bullet points are removed', () => {
	const form = new FormData();
	for (const id of ['1', '2', '3', 'x']) form.append('shown', id);
	form.append('keep', '2');
	expect(removedIds(form)).toEqual([1, 3]);
});

test('describes an entry with the parts it has', () => {
	const entry = { title: 'Engineer', organization: 'Acme', dates: '', bullets: [] };
	expect(describeEntry(entry)).toBe('Acme · Engineer');
	expect(describeEntry({ ...entry, organization: '' })).toBe('Engineer');
});
