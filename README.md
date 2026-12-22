# job-tracker

A SvelteKit app for tracking job applications, backed by Postgres. Each application has a job title, company,
application date, posting URL, a PDF of the job posting, and the resume used (PDF, DOC, DOCX, ODT or RTF).

Uploaded files (up to 10 MB each) are stored in Postgres, so backing up the database backs up everything.

> The app has no login. Docker Compose only publishes it on `localhost`; add authentication before exposing it
> to a network.

## Run with Docker

```bash
docker compose up --build -d
```

Open <http://localhost:3000>. Data is kept in the `db-data` volume; `docker compose down` keeps it and
`docker compose down -v` deletes it.

To change ports or the database password, copy `.env.example` to `.env` and edit it before the first start.

## Run locally

Requires Node 22.17 or newer and a Postgres database. The Compose file can provide just the database:

```bash
cp .env.example .env
docker compose up -d db
npm install
npm run dev
```

Open <http://localhost:5173>. To use your own Postgres instead, skip the `docker compose` line and set
`DATABASE_URL` in `.env`.

For a production build without Docker, run `npm run build` and then `npm start` (port 3000). `ORIGIN` in `.env`
must match the address in your browser, or saving forms is rejected.

## Link from other apps

`/applications/new` accepts `job_title`, `company_name` and `url` in its address and fills in the form.
[job-listing-app](https://github.com/softwareofchoice/job-listing-app) uses this for its "Track this job" button.

## Database

The schema lives in numbered SQL files in `db/migrations`. The app runs any new ones at startup, in order, and records
them in the `schema_migrations` table, so normally there is nothing to do.

To initialize or update the database yourself, run the files with `psql`. With the Compose database:

```bash
cat db/migrations/*.sql | docker compose exec -T db psql -U jobtracker -d jobtracker -v ON_ERROR_STOP=1 -1
```

With any other Postgres, using the same user the app connects as:

```bash
cat db/migrations/*.sql | psql "postgres://jobtracker:jobtracker@localhost:5432/jobtracker" -v ON_ERROR_STOP=1 -1
```

To change the schema, add a new file such as `003_add_status.sql` rather than editing an existing one, which will not
run again on databases that already have it. Write it so it can safely run twice, because it may be run both by hand
and by the app:

```sql
ALTER TABLE applications ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'applied';
```

Do not put `BEGIN` or `COMMIT` in these files; both methods already run them in a transaction.

Back up and restore:

```bash
docker compose exec -T db pg_dump -U jobtracker -Fc jobtracker > backup.dump
docker compose exec -T db pg_restore -U jobtracker -d jobtracker --clean --if-exists < backup.dump
```

## Checks

```bash
npm run check
npm test
```
