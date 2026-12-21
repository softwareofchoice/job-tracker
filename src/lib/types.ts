export const FILE_KINDS = ['application', 'resume'] as const;
export type FileKind = (typeof FILE_KINDS)[number];

export const MAX_FILE_MB = 10;

/** `accept` lists for the file inputs. The server enforces the same extensions. */
export const ACCEPT: Record<FileKind, string[]> = {
	application: ['.pdf'],
	resume: ['.pdf', '.doc', '.docx', '.odt', '.rtf']
};

export interface ApplicationFields {
	job_title: string;
	company_name: string;
	/** YYYY-MM-DD */
	applied_on: string;
	url: string;
}

export interface Application extends ApplicationFields {
	id: number;
	/** Filenames, or null when nothing has been uploaded. */
	application_file: string | null;
	resume_file: string | null;
}

export type FieldErrors = Partial<
	Record<keyof ApplicationFields | 'application_file' | 'resume_file', string>
>;
