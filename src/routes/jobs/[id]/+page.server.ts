import { error } from '@sveltejs/kit';
import { parseId } from '#lib/server/applications.js';
import { getJob, setHidden } from '#lib/server/listings.js';
import type { Actions, PageServerLoad } from './$types';

function requireId(value: string) {
	const id = parseId(value);
	if (!id) error(404, 'Job not found');
	return id;
}

export const load: PageServerLoad = async ({ params }) => ({
	job: await getJob(requireId(params.id))
});

export const actions: Actions = {
	hide: async ({ params, request }) => {
		const form = await request.formData();
		await setHidden(requireId(params.id), form.get('hidden') === 'true');
	}
};
