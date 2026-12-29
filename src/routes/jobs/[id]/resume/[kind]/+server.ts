import { error } from '@sveltejs/kit';
import { requireId } from '#lib/server/applications.js';
import { getJob } from '#lib/server/listings.js';
import { getResumeFile, getTailoredResume } from '#lib/server/rounder.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	if (params.kind !== 'pdf' && params.kind !== 'docx') error(404, 'File not found');
	const resume = await getTailoredResume(await getJob(requireId(params.id)));
	if (!resume) error(404, 'This tailored resume is not ready');
	const file = await getResumeFile(resume.id, params.kind);
	return new Response(file.data, {
		headers: {
			'content-type': file.mime_type,
			'content-disposition': `inline; filename="${file.filename}"`,
			'cache-control': 'no-store',
			'x-content-type-options': 'nosniff'
		}
	});
};
