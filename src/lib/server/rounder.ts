import { error } from '@sveltejs/kit';
import { RESUME_ROUNDER_URL } from '$app/env/private';
import type { JobDetail } from '#lib/listings.js';
import type { ResumeKind, RounderStatus, TailoredResume } from '#lib/rounder.js';

/** Sends a request to resume-rounder's REST API. */
async function request(path: string, method = 'GET', body?: object): Promise<Response> {
	let response: Response;
	try {
		response = await fetch(`${RESUME_ROUNDER_URL}/api/${path}`, {
			method,
			headers: body && { 'content-type': 'application/json' },
			body: body && JSON.stringify(body),
			signal: AbortSignal.timeout(15_000)
		});
	} catch (cause) {
		console.error(`Could not reach ${RESUME_ROUNDER_URL}:`, cause);
		error(503, 'Could not reach resume-rounder. Start it, then reload this page.');
	}
	// 409 means the resume is being tailored, and the page shows that. Callers handle 404.
	if (!response.ok && response.status !== 409 && response.status !== 404) {
		console.error(`${method} ${response.url} returned HTTP ${response.status}`);
		error(502, 'resume-rounder had a problem. Its log says what went wrong.');
	}
	return response;
}

export const getRounderStatus = async (): Promise<RounderStatus> =>
	(await request('status')).json();

export async function getTailoredResume(job: JobDetail): Promise<TailoredResume | null> {
	const response = await request(`resumes?${new URLSearchParams({ url: job.url })}`);
	return response.status === 404 ? null : response.json();
}

export const tailorResume = ({ title, company, url, description }: JobDetail) =>
	request('resumes', 'POST', { title, company, url, description });

export const chooseBullets = (id: string, removed: number[]) =>
	request(`resumes/${id}`, 'PATCH', { removed });

export const isResumeId = (value: string | null): value is string =>
	value !== null && /^[0-9a-f]{16}$/.test(value);

export async function getResumeFile(id: string, kind: ResumeKind) {
	const response = await request(`resumes/${id}/${kind}`);
	if (!response.ok) error(404, 'This tailored resume is not ready');
	return {
		data: Buffer.from(await response.arrayBuffer()),
		mime_type: response.headers.get('content-type') ?? 'application/octet-stream',
		filename:
			response.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1] ??
			`Resume.${kind}`
	};
}
