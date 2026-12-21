import { fail, redirect } from '@sveltejs/kit';
import { createApplication } from '#lib/server/applications.js';
import { parseApplicationForm } from '#lib/server/validation.js';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const parsed = await parseApplicationForm(await request.formData());
		if (Object.keys(parsed.errors).length) {
			return fail(400, { errors: parsed.errors, fields: parsed.fields });
		}
		await createApplication(parsed);
		redirect(303, '/');
	}
};
