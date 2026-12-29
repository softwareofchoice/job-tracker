import { error } from '@sveltejs/kit';
import { JOB_LISTINGS_URL } from '$app/env/private';
import type {
	CompanyList,
	JobDetail,
	JobsPipeTotals,
	JobSummary,
	Show,
	Sort,
	Status
} from '#lib/listings.js';

/** Sends a request to job-listing-app's REST API. */
async function request(path: string, method = 'GET', body?: object): Promise<Response> {
	let response: Response;
	try {
		response = await fetch(`${JOB_LISTINGS_URL}/api/${path}`, {
			method,
			headers: body && { 'content-type': 'application/json' },
			body: body && JSON.stringify(body),
			signal: AbortSignal.timeout(15_000)
		});
	} catch (cause) {
		console.error(`Could not reach ${JOB_LISTINGS_URL}:`, cause);
		error(503, 'Could not reach job-listing-app. Start it, then reload this page.');
	}
	if (response.status === 404) error(404, 'Job not found');
	// 409 means a scan is already running, and the page shows its progress.
	if (!response.ok && response.status !== 409) {
		console.error(`${method} ${response.url} returned HTTP ${response.status}`);
		error(502, 'job-listing-app had a problem. Its log says what went wrong.');
	}
	return response;
}

const get = async <T>(path: string): Promise<T> => (await request(path)).json();

export const getStatus = () => get<Status>('status');

export const listJobs = (q: string, show: Show, sort: Sort) =>
	get<{ total: number; jobs: JobSummary[] }>(`jobs?${new URLSearchParams({ q, show, sort })}`);

export const getJob = (id: number) => get<JobDetail>(`jobs/${id}`);

export const listCompanies = (params: Record<string, string>) =>
	get<CompanyList>(`companies?${new URLSearchParams(params)}`);

export const getJobsPipe = () => get<JobsPipeTotals[]>('jobspipe');

export const startScan = () => request('scans', 'POST');

export const startRanking = () => request('rankings', 'POST');

export const setHidden = (id: number, hidden: boolean) =>
	request(`jobs/${id}`, 'PATCH', { hidden });
