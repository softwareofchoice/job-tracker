import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'Postgres connection string',
		schema: (value) => {
			// `vite build` also validates this, but no database is needed until the app runs.
			if (building) return value ?? '';
			if (!value) throw new Error('DATABASE_URL must be set (see .env.example)');
			return value;
		}
	}
});
