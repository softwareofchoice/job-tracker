import { requireId } from '#lib/server/applications.js';
import { getJob, setHidden } from '#lib/server/listings.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => ({
	job: await getJob(requireId(params.id))
});

export const actions: Actions = {
	hide: async ({ params, request }) => {
		const form = await request.formData();
		await setHidden(requireId(params.id), form.get('hidden') === 'true');
	}
};
