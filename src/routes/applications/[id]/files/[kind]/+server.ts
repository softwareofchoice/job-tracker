import { error } from '@sveltejs/kit';
import { getFile, parseId } from '#lib/server/applications.js';
import { FILE_KINDS } from '#lib/types.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const id = parseId(params.id);
	const kind = FILE_KINDS.find((k) => k === params.kind);
	const file = id !== null && kind && (await getFile(id, kind));
	if (!file) error(404, 'File not found');

	// Browsers can display PDFs; Word-type files are downloaded.
	const disposition = file.mime_type === 'application/pdf' ? 'inline' : 'attachment';
	const encodedName = encodeURIComponent(file.filename.toWellFormed()).replace(
		/['()*]/g,
		(c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
	);

	return new Response(file.data, {
		headers: {
			'content-type': file.mime_type,
			'content-length': String(file.data.length),
			'content-disposition': `${disposition}; filename*=UTF-8''${encodedName}`,
			'x-content-type-options': 'nosniff',
			'cache-control': 'private, no-cache'
		}
	});
};
