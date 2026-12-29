import { error } from '@sveltejs/kit';
import { removedIds } from '#lib/rounder.js';
import { requireId } from '#lib/server/applications.js';
import { getJob } from '#lib/server/listings.js';
import {
	chooseBullets,
	getRounderStatus,
	getTailoredResume,
	isResumeId,
	tailorResume
} from '#lib/server/rounder.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const job = await getJob(requireId(params.id));
	const [status, resume] = await Promise.all([getRounderStatus(), getTailoredResume(job)]);
	return { job: { id: job.id, title: job.title, company: job.company, url: job.url }, status, resume };
};

export const actions: Actions = {
	tailor: async ({ params }) => {
		await tailorResume(await getJob(requireId(params.id)));
	},
	choose: async ({ request }) => {
		const form = await request.formData();
		const id = form.get('resume');
		if (typeof id !== 'string' || !isResumeId(id)) error(400, 'Reload the page and try again');
		await chooseBullets(id, removedIds(form));
		return { saved: true };
	}
};
