/** Types and helpers for the resumes tailored by resume-rounder. */

export interface Bullet {
	id: number;
	text: string;
	/** 0 to 100, or null when the model did not rate it. */
	score: number | null;
	reason: string;
	removed: boolean;
}

export interface ResumeEntry {
	title: string;
	organization: string;
	dates: string;
	bullets: Bullet[];
}

export interface TailoredResume {
	id: string;
	status: 'running' | 'done' | 'failed';
	problem: string | null;
	/** Null until the first success. */
	finished_at: string | null;
	made_by: string | null;
	/** The resume in config.yaml has changed since. */
	outdated: boolean;
	pages: number;
	page_limit: number;
	/** In the original resume, but not in this one. */
	missing_words: string[];
	sections: { heading: string; entries: ResumeEntry[] }[];
}

export interface RounderStatus {
	problem: string | null;
	resume: string | null;
	model: string | null;
	provider: 'anthropic' | 'ollama' | null;
}

export type ResumeKind = 'pdf' | 'docx';

/** The parts of the resume that have bullet points to choose from. */
export const entriesWithBullets = (resume: TailoredResume) =>
	resume.sections.flatMap((section) => section.entries).filter((entry) => entry.bullets.length);

export const describeEntry = (entry: ResumeEntry) =>
	[entry.organization, entry.title].filter(Boolean).join(' · ') || 'Untitled';

/** The bullet points to leave out: all that were shown without a tick. */
export function removedIds(form: FormData) {
	const ids = (name: string) => form.getAll(name).map(Number).filter(Number.isInteger);
	const kept = new Set(ids('keep'));
	return ids('shown').filter((id) => !kept.has(id));
}
