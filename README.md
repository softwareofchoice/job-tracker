# job-tracker

A SvelteKit app for tracking job applications, backed by Postgres. Each application has a job title, company,
application date, posting URL, a PDF of the job posting, and the resume used (PDF, DOC, DOCX, ODT or RTF). It can also find jobs to apply for.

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

## Find jobs

**Find jobs** shows recent openings that match your settings, ranked against your resume. The jobs come from
[job-listing-app](https://github.com/softwareofchoice/job-listing-app), a separate REST API: follow its README to set
it up and start it with Docker. Everything else here works without it.

**Track this job** opens the new application form with the title, company and URL filled in. Any link can do the same,
by adding `job_title`, `company_name` and `url` to the address of `/applications/new`.

In Docker the two apps reach each other through a network called `job-apps`. They can start in any order. Whichever
starts second prints a warning that the network was not created for it, which is expected. Outside Docker, set
`JOB_LISTINGS_URL` in `.env` if the API is not at <http://localhost:8000>.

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

To keep the database on Neon, a hosted Postgres that sleeps when idle, and use it from several computers, see
[docs/neon.md](docs/neon.md).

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
