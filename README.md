# job-tracker

A SvelteKit app for tracking job applications, backed by Postgres. Each application has a job title, company,
application date, posting URL, a PDF of the application, and the resume used (PDF, DOC, DOCX, ODT or RTF).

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

## Database

Tables are created automatically at startup. To change the schema, add a numbered file such as `002_status.sql` to
`src/lib/server/migrations`; each file runs once, in order.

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
