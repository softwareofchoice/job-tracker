import { describe, expect, it } from 'vitest';
import { MAX_FILE_MB } from '#lib/types.js';
import { parseApplicationForm } from './validation.js';

function form(overrides: Record<string, string | File> = {}) {
	const data = new FormData();
	const values = {
		job_title: ' Engineer ',
		company_name: 'Acme',
		applied_on: '2026-02-28',
		url: 'https://example.com/jobs/1',
		...overrides
	};
	for (const [name, value] of Object.entries(values)) data.set(name, value);
	return data;
}

describe('parseApplicationForm', () => {
	it('accepts a valid form and trims text', async () => {
		const { fields, errors, uploads } = await parseApplicationForm(form());
		expect(errors).toEqual({});
		expect(uploads).toEqual([]);
		expect(fields.job_title).toBe('Engineer');
	});

	it('requires title, company and date, but not URL', async () => {
		const { errors } = await parseApplicationForm(
			form({ job_title: ' ', company_name: '', applied_on: '', url: '' })
		);
		expect(Object.keys(errors).sort()).toEqual(['applied_on', 'company_name', 'job_title']);
	});

	it.each(['2026-02-30', '2026-13-01', '0000-01-01', 'yesterday'])(
		'rejects the date %s',
		async (applied_on) => {
			const { errors } = await parseApplicationForm(form({ applied_on }));
			expect(errors.applied_on).toBeDefined();
		}
	);

	it.each(['javascript:alert(1)', 'example.com', 'ftp://example.com'])(
		'rejects the URL %s',
		async (url) => {
			const { errors } = await parseApplicationForm(form({ url }));
			expect(errors.url).toBeDefined();
		}
	);

	it.each([
		['cv.pdf', '%PDF-1.7'],
		['cv.DOCX', 'PK\x03\x04'],
		['cv.odt', 'PK\x03\x04'],
		['cv.rtf', '{\\rtf1'],
		['cv.doc', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])]
	])('accepts the resume %s', async (name, content) => {
		const resume_file = new File([content], name);
		const { errors, uploads } = await parseApplicationForm(form({ resume_file }));
		expect(errors).toEqual({});
		expect(uploads[0]).toMatchObject({ kind: 'resume', filename: name });
	});

	it('only accepts PDFs for the application', async () => {
		const application_file = new File(['PK\x03\x04'], 'app.docx');
		const { errors } = await parseApplicationForm(form({ application_file }));
		expect(errors.application_file).toContain('.pdf');
	});

	it('rejects files whose content does not match the extension', async () => {
		const resume_file = new File(['<script>'], 'cv.pdf');
		const { errors } = await parseApplicationForm(form({ resume_file }));
		expect(errors.resume_file).toContain('valid .pdf');
	});

	it('rejects oversized files', async () => {
		const resume_file = new File(['%PDF-', new Uint8Array(MAX_FILE_MB * 1024 * 1024)], 'cv.pdf');
		const { errors } = await parseApplicationForm(form({ resume_file }));
		expect(errors.resume_file).toContain('smaller');
	});

	it('prefers a new upload over a removal of the same file', async () => {
		const resume_file = new File(['%PDF-'], 'cv.pdf');
		const parsed = await parseApplicationForm(
			form({ resume_file, remove_resume: 'on', remove_application: 'on' })
		);
		expect(parsed.uploads).toHaveLength(1);
		expect(parsed.removals).toEqual(['application']);
	});
});
