import {
	ACCEPT,
	FILE_KINDS,
	MAX_FILE_MB,
	type ApplicationFields,
	type FieldErrors,
	type FileKind
} from '#lib/types.js';

export interface Upload {
	kind: FileKind;
	filename: string;
	mime_type: string;
	data: Buffer;
}

export interface ParsedForm {
	fields: ApplicationFields;
	uploads: Upload[];
	/** Existing files the user ticked for removal. */
	removals: FileKind[];
	errors: FieldErrors;
}

const ZIP = Buffer.from('PK\x03\x04', 'latin1');

/** Known file types, with the leading bytes a genuine file must have. */
const TYPES: Record<string, { mime: string; magic: Buffer }> = {
	'.pdf': { mime: 'application/pdf', magic: Buffer.from('%PDF-') },
	'.doc': { mime: 'application/msword', magic: Buffer.from('d0cf11e0a1b11ae1', 'hex') },
	'.docx': {
		mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
		magic: ZIP
	},
	'.odt': { mime: 'application/vnd.oasis.opendocument.text', magic: ZIP },
	'.rtf': { mime: 'application/rtf', magic: Buffer.from('{\\rtf') }
};

function isRealDate(value: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900') return false;
	const date = new Date(`${value}T00:00:00Z`);
	// Rejects dates such as 2026-02-30, which JavaScript would roll over.
	return !isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isHttpUrl(value: string) {
	try {
		return ['http:', 'https:'].includes(new URL(value).protocol);
	} catch {
		return false;
	}
}

async function readUpload(kind: FileKind, file: File): Promise<Upload | string> {
	const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase() ?? '';
	if (!ACCEPT[kind].includes(extension)) return `Must be one of: ${ACCEPT[kind].join(', ')}`;
	if (file.size > MAX_FILE_MB * 1024 * 1024) return `Must be ${MAX_FILE_MB} MB or smaller`;

	const { mime, magic } = TYPES[extension];
	const data = Buffer.from(await file.arrayBuffer());
	if (!data.subarray(0, magic.length).equals(magic)) {
		return `This does not look like a valid ${extension} file`;
	}
	return { kind, filename: file.name, mime_type: mime, data };
}

export async function parseApplicationForm(form: FormData): Promise<ParsedForm> {
	const text = (name: string) => {
		const value = form.get(name);
		return typeof value === 'string' ? value.trim() : '';
	};

	const fields: ApplicationFields = {
		job_title: text('job_title'),
		company_name: text('company_name'),
		applied_on: text('applied_on'),
		url: text('url')
	};
	const errors: FieldErrors = {};
	const uploads: Upload[] = [];
	const removals: FileKind[] = [];

	if (!fields.job_title) errors.job_title = 'Enter a job title';
	if (!fields.company_name) errors.company_name = 'Enter a company name';
	if (!isRealDate(fields.applied_on)) errors.applied_on = 'Enter a valid date';
	if (fields.url && !isHttpUrl(fields.url)) {
		errors.url = 'Enter a full URL starting with http:// or https://';
	}

	for (const kind of FILE_KINDS) {
		const file = form.get(`${kind}_file`);
		// Browsers submit an empty, unnamed file when nothing is selected.
		if (file instanceof File && file.name) {
			const result = await readUpload(kind, file);
			if (typeof result === 'string') errors[`${kind}_file`] = result;
			else uploads.push(result);
		} else if (form.has(`remove_${kind}`)) {
			removals.push(kind);
		}
	}

	return { fields, uploads, removals, errors };
}
