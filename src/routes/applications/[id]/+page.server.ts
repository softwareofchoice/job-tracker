import { error, fail, redirect } from '@sveltejs/kit';
import {
	deleteApplication,
	getApplication,
	parseId,
	updateApplication
} from '#lib/server/applications.js';
import { parseApplicationForm } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

function requireId(value: string) {
	const id = parseId(value);
	if (id === null) error(404, 'Application not found');
	return id;
}

export const load: PageServerLoad = async ({ params }) => {
	const application = await getApplication(requireId(params.id));
	if (!application) error(404, 'Application not found');
	return { application };
};

export const actions: Actions = {
	save: async ({ params, request }) => {
		const id = requireId(params.id);
		const parsed = await parseApplicationForm(await request.formData());
		if (Object.keys(parsed.errors).length) {
			return fail(400, { errors: parsed.errors, fields: parsed.fields });
		}
		if (!(await updateApplication(id, parsed))) error(404, 'Application not found');
		redirect(303, '/');
	},
	delete: async ({ params }) => {
		await deleteApplication(requireId(params.id));
		redirect(303, '/');
	}
};
