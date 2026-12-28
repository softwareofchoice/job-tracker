import postgres from 'postgres';
import { DATABASE_URL } from '$app/env/private';

// A hosted database that sleeps when idle would otherwise cut unused connections itself.
export const sql = postgres(DATABASE_URL, { onnotice: () => {}, idle_timeout: 60 });

const migrations = import.meta.glob<string>('/db/migrations/*.sql', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** Applies any migration files that have not run yet, in filename order. */
export async function migrate() {
	await sql.begin(async (tx) => {
		// Stops two app instances starting together from migrating at the same time.
		await tx`SELECT pg_advisory_xact_lock(727001)`;
		await tx`CREATE TABLE IF NOT EXISTS schema_migrations (
			name text PRIMARY KEY,
			applied_at timestamptz NOT NULL DEFAULT now()
		)`;
		const rows = await tx<{ name: string }[]>`SELECT name FROM schema_migrations`;
		const done = new Set(rows.map((row) => row.name));

		for (const path of Object.keys(migrations).sort()) {
			const name = path.split('/').pop()!;
			if (done.has(name)) continue;
			await tx.unsafe(migrations[path]);
			await tx`INSERT INTO schema_migrations (name) VALUES (${name})`;
			console.log(`Applied migration ${name}`);
		}
	});
}
