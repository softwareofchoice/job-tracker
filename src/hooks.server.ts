import type { ServerInit } from '@sveltejs/kit/hooks';
import { migrate, sql } from '#lib/server/db.js';

export const init: ServerInit = async () => {
	await migrate();

	// Emitted by adapter-node once in-flight requests have finished.
	process.once('sveltekit:shutdown', () => sql.end({ timeout: 5 }));
};
