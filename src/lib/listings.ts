/** Types and helpers for the jobs found by job-listing-app. */

export const SHOW = { new: 'New', open: 'All open', hidden: 'Hidden', closed: 'Closed' };
export type Show = keyof typeof SHOW;

export const SORT = { fit: 'Best fit', newest: 'Newest posted' };
export type Sort = keyof typeof SORT;

export interface JobSummary {
	id: number;
	title: string;
	company: string;
	location: string;
	url: string;
	salary: string | null;
	posted_at: string | null;
	matched_skills: string[];
	hidden: boolean;
	summary: string | null;
	/** 0 to 100, or null until the job has been ranked. */
	fit: number | null;
}

export interface JobDetail extends JobSummary {
	description: string;
	active: boolean;
	title_score: number | null;
	skills_score: number | null;
	experience_score: number | null;
	preferences_score: number | null;
	strengths: string[] | null;
	gaps: string[] | null;
	ranked_by: string | null;
	ranked_at: string | null;
}

export interface Scan {
	status: 'running' | 'done' | 'failed';
	/** Ranked the saved jobs without looking for new ones. */
	rank_only: boolean;
	finished_at: string | null;
	boards_total: number;
	boards_done: number;
	fetched: number;
	matched: number;
	to_rank: number;
	ranked: number;
	problems: string[];
}

export interface Status {
	scan: Scan | null;
	new_jobs: number;
	config_problem: string | null;
}

export const SERVICES = { greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby' };
export type Service = keyof typeof SERVICES;

export const COMPANY_SORT = { name: 'Name', newest: 'Newest found' };
export type CompanySort = keyof typeof COMPANY_SORT;

export const ORIGIN = { own: 'Your config', built_in: 'Built-in list', found: 'Found' };

export interface Company {
	source: Service;
	board: string;
	name: string;
	url: string;
	origin: keyof typeof ORIGIN;
	/** Null for companies that are only in config.yaml or the built-in list. */
	added_at: string | null;
	last_read_at: string | null;
}

export interface CompanyList {
	total: number;
	page: number;
	pages: number;
	companies: Company[];
	config_problem: string | null;
}

export interface JobsPipeTotals {
	source: Service;
	jobs: number;
	new_companies: number;
	checked_at: string;
}

export const formatDay = (value: string) =>
	new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' });

export const describeJob = (job: JobSummary) =>
	[job.company, job.location, job.salary, job.posted_at && formatDay(job.posted_at)]
		.filter(Boolean)
		.join(' · ');

/** The new application form, filled in with this job. */
export const trackUrl = (job: Pick<JobSummary, 'title' | 'company' | 'url'>) =>
	`/applications/new?${new URLSearchParams({
		job_title: job.title,
		company_name: job.company,
		url: job.url
	})}`;

export function describeScan(scan: Scan) {
	const n = (value: number) => value.toLocaleString('en-US');
	const progress = `${n(scan.fetched)} jobs read, ${n(scan.matched)} matched`;
	const ranked = `, ${scan.ranked} of ${scan.to_rank} ranked`;
	if (scan.status === 'running') {
		if (scan.rank_only) return `Ranking saved jobs: ${scan.ranked} of ${scan.to_rank} ranked.`;
		if (!scan.boards_total) return 'Scanning: checking for new companies.';
		const boards = `${n(scan.boards_done)} of ${n(scan.boards_total)} companies checked`;
		return `Scanning: ${boards}, ${progress}${scan.to_rank ? ranked : ''}.`;
	}
	const finished =
		scan.finished_at &&
		new Date(scan.finished_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
	const result = scan.status === 'done' ? 'finished' : 'stopped early';
	if (scan.rank_only) {
		const outcome =
			scan.status === 'done' && !scan.to_rank
				? 'all scores were already up to date'
				: `${scan.ranked} of ${scan.to_rank} ranked`;
		return `Ranking saved jobs ${result} ${finished ?? ''}: ${outcome}.`;
	}
	return `Last scan ${result} ${finished ?? ''}: ${n(scan.boards_done)} companies checked, ${progress}${ranked}.`;
}
