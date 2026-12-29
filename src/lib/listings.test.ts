import { expect, it } from 'vitest';
import { describeJob, describeScan, trackUrl, type JobSummary, type Scan } from './listings.js';

const job: JobSummary = {
	id: 1,
	title: 'Engineer <C&A>',
	company: 'Acme',
	location: '',
	url: 'https://example.com/1?a=b&c=d',
	salary: null,
	posted_at: '2026-12-15T12:00:00Z',
	matched_skills: [],
	hidden: false,
	summary: null,
	fit: null
};
const scan: Scan = {
	status: 'running',
	rank_only: false,
	finished_at: null,
	boards_total: 0,
	boards_done: 0,
	fetched: 0,
	matched: 0,
	to_rank: 0,
	ranked: 0,
	problems: []
};

it('leaves out missing job details', () => {
	expect(describeJob(job)).toBe('Acme · Dec 15, 2026');
});

it('keeps special characters when filling in the application form', () => {
	const params = new URL(trackUrl(job), 'http://localhost').searchParams;
	expect(Object.fromEntries(params)).toEqual({
		job_title: job.title,
		company_name: job.company,
		url: job.url
	});
});

it('describes each stage of a scan', () => {
	expect(describeScan(scan)).toContain('checking for new companies');
	const reading = { ...scan, boards_total: 9000, boards_done: 1200 };
	expect(describeScan(reading)).toContain('1,200 of 9,000 companies checked');
	expect(describeScan(reading)).not.toContain('ranked');
	expect(describeScan({ ...reading, to_rank: 5, ranked: 2 })).toContain('2 of 5 ranked');
	const failed: Scan = { ...reading, status: 'failed', finished_at: '2026-12-15T12:00:00Z' };
	expect(describeScan(failed)).toContain('stopped early Dec 15, 2026');
});

it('describes ranking without a scan', () => {
	const ranking: Scan = { ...scan, rank_only: true, to_rank: 12, ranked: 3 };
	expect(describeScan(ranking)).toBe('Ranking saved jobs: 3 of 12 ranked.');
	const done: Scan = { ...ranking, status: 'done', finished_at: '2026-12-15T12:00:00Z' };
	expect(describeScan({ ...done, ranked: 12 })).toContain('12 of 12 ranked');
	expect(describeScan({ ...done, to_rank: 0, ranked: 0 })).toContain('already up to date');
	expect(describeScan({ ...done, status: 'failed' })).toContain('stopped early');
});
