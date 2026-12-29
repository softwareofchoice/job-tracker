import { fail, redirect } from '@sveltejs/kit';
import { createApplication } from '#lib/server/applications.js';
import { getResumeFile, isResumeId } from '#lib/server/rounder.js';
import { parseApplicationForm } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

/** Lets other apps link here with details filled in, such as ?job_title=Engineer&url=https://… */
export const load: PageServerLoad = ({ url }) => {
	const param = (name: string) => url.searchParams.get(name) ?? '';
	const tailored = url.searchParams.get('tailored');
	return {
		tailored: isResumeId(tailored),
		prefill: {
			job_title: param('job_title'),
			company_name: param('company_name'),
			applied_on: '',
			url: param('url')
		}
	};
};

export const actions: Actions = {
	default: async ({ request, url }) => {
		const form = await request.formData();
		const parsed = await parseApplicationForm(form);
		if (Object.keys(parsed.errors).length) {
			return fail(400, { errors: parsed.errors, fields: parsed.fields });
		}
		// Another resume chosen in the form wins over the tailored one.
		const tailored = url.searchParams.get('tailored');
		const chosen = parsed.uploads.some((upload) => upload.kind === 'resume');
		if (isResumeId(tailored) && form.has('use_tailored') && !chosen) {
			try {
				parsed.uploads.push({ kind: 'resume', ...(await getResumeFile(tailored, 'pdf')) });
			} catch {
				const message = 'Could not get the tailored resume. Start resume-rounder, or untick it.';
				return fail(503, { errors: { resume_file: message }, fields: parsed.fields });
			}
		}
		await createApplication(parsed);
		redirect(303, '/');
	}
};
