import { error } from '@sveltejs/kit';
import type { TransactionSql } from 'postgres';
import type { Application, FileKind } from '#lib/types.js';
import { sql } from './db.js';
import type { ParsedForm, Upload } from './validation.js';

const SORTS = {
	newest: sql`a.applied_on DESC, a.id DESC`,
	oldest: sql`a.applied_on, a.id`,
	company: sql`lower(a.company_name), a.applied_on DESC`,
	title: sql`lower(a.job_title), a.applied_on DESC`
};
export type Sort = keyof typeof SORTS;

export const isSort = (value: string | null): value is Sort =>
	value !== null && Object.hasOwn(SORTS, value);

const selectApplications = sql`
	SELECT a.id, a.job_title, a.company_name, a.applied_on::text AS applied_on,
		coalesce(a.url, '') AS url,
		post.filename AS posting_file, res.filename AS resume_file
	FROM applications a
	LEFT JOIN application_files post ON post.application_id = a.id AND post.kind = 'posting'
	LEFT JOIN application_files res ON res.application_id = a.id AND res.kind = 'resume'
`;

export async function listApplications(search: string, sort: Sort): Promise<Application[]> {
	const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
	return [
		...(await sql<Application[]>`
			${selectApplications}
			WHERE a.job_title ILIKE ${pattern} OR a.company_name ILIKE ${pattern}
			ORDER BY ${SORTS[sort]}
		`)
	];
}

export async function countApplications(): Promise<number> {
	const [row] = await sql<{ count: number }[]>`SELECT count(*)::int AS count FROM applications`;
	return row.count;
}

export async function getApplication(id: number): Promise<Application | undefined> {
	const [row] = await sql<Application[]>`${selectApplications} WHERE a.id = ${id}`;
	return row;
}

async function saveFiles(tx: TransactionSql, id: number, uploads: Upload[]) {
	for (const { kind, filename, mime_type, data } of uploads) {
		await tx`
			INSERT INTO application_files (application_id, kind, filename, mime_type, data)
			VALUES (${id}, ${kind}, ${filename}, ${mime_type}, ${data})
			ON CONFLICT (application_id, kind) DO UPDATE
			SET filename = excluded.filename, mime_type = excluded.mime_type, data = excluded.data
		`;
	}
}

export async function createApplication({ fields, uploads }: ParsedForm) {
	await sql.begin(async (tx) => {
		const [{ id }] = await tx<{ id: number }[]>`
			INSERT INTO applications (job_title, company_name, applied_on, url)
			VALUES (${fields.job_title}, ${fields.company_name}, ${fields.applied_on}, ${fields.url || null})
			RETURNING id
		`;
		await saveFiles(tx, id, uploads);
	});
}

/** Returns false if the application does not exist. */
export async function updateApplication(id: number, { fields, uploads, removals }: ParsedForm) {
	return sql.begin(async (tx) => {
		const updated = await tx`
			UPDATE applications
			SET job_title = ${fields.job_title}, company_name = ${fields.company_name},
				applied_on = ${fields.applied_on}, url = ${fields.url || null}, updated_at = now()
			WHERE id = ${id}
		`;
		if (updated.count === 0) return false;

		for (const kind of removals) {
			await tx`DELETE FROM application_files WHERE application_id = ${id} AND kind = ${kind}`;
		}
		await saveFiles(tx, id, uploads);
		return true;
	});
}

export async function deleteApplication(id: number) {
	await sql`DELETE FROM applications WHERE id = ${id}`;
}

export async function getFile(id: number, kind: FileKind) {
	const [file] = await sql<{ filename: string; mime_type: string; data: Buffer<ArrayBuffer> }[]>`
		SELECT filename, mime_type, data FROM application_files
		WHERE application_id = ${id} AND kind = ${kind}
	`;
	return file;
}

/** Parses a route parameter, returning null for anything that cannot be a row id. */
export function parseId(value: string): number | null {
	const id = Number(value);
	return /^\d+$/.test(value) && id <= 2147483647 ? id : null;
}

/** For the job pages: anything that cannot be a row id is simply not found. */
export function requireId(value: string): number {
	return parseId(value) ?? error(404, 'Job not found');
}
