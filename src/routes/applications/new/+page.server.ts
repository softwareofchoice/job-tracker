import { fail, redirect } from '@sveltejs/kit';
import { createApplication } from '#lib/server/applications.js';
import { parseApplicationForm } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

/** Lets other apps link here with details filled in, such as ?job_title=Engineer&url=https://… */
export const load: PageServerLoad = ({ url }) => {
	const param = (name: string) => url.searchParams.get(name) ?? '';
	return {
		prefill: {
			job_title: param('job_title'),
			company_name: param('company_name'),
			applied_on: '',
			url: param('url')
		}
	};
};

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
