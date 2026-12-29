# job-tracker

A SvelteKit and Postgres app with two parts:

- **Applications**: a record of jobs applied for, with the posting PDF and the resume used.
- **Find jobs** (`/jobs`): the pages of [job-listing-app](https://github.com/softwareofchoice/job-listing-app), a
  separate Python REST API that finds and ranks jobs. All of its UI belongs here.

`README.md` covers setup, Docker, the database and checks. It is the place for user-facing instructions.

## Where things are

- `src/lib/server/listings.ts`: every call to the job-listing-app API. `src/lib/listings.ts`: its types and text.
  When the API changes, update these together with `app/api.py` there.
- `src/lib/server/rounder.ts` and `src/lib/rounder.ts`: the same for
  [resume-rounder](https://github.com/softwareofchoice/resume-rounder), which tailors the resume to a job.
- `src/lib/server/applications.ts`: all SQL. `validation.ts`: form and file checks.
- `src/env.ts`: environment variables. Compose sets `DATABASE_URL` and `JOB_LISTINGS_URL` itself, because the values in
  `.env` are for running outside Docker.
- `db/migrations`: numbered SQL files, applied at startup. Never edit one that has been merged; add a new file that is
  safe to run twice.

## Decisions to keep

- There is no login, so ports are only published on `127.0.0.1`.
- The browser never calls job-listing-app or resume-rounder. The server does, and SvelteKit refuses form posts from other websites.
- Everything except Find jobs must work while job-listing-app is off, and only `/jobs/{id}/resume` needs resume-rounder.
- All three apps declare the Docker network `job-apps`, so they can start in any order. The warning this prints is expected.
- Forms also work without JavaScript.
- `REMOTE_DATABASE_URL` points Compose at a hosted database (`docs/neon.md`, for both apps). Neon only sleeps when nothing
  uses it, so idle connections are closed and nothing may query on a timer.
- Each app has its own Neon project, because both have a `schema_migrations` table. The addresses must not be pooled
  (`-pooler`): that breaks scans in job-listing-app.
- `neon.ts` only describes the Neon project, and its two packages are development only. The app uses neither Neon Auth
  nor Object Storage. Do not run `neon deploy` unless asked.

## Conventions

- Svelte 5 runes, tabs, few comments, plain words in messages to the user.
- Before committing: `npm run check` and `npm test`.
- Do not open pull requests unless asked.

## Current state (2026-12-28)

Update or remove this section when it changes.

- **This app runs on Neon**: Postgres 18, project linked in `.neon` (not in Git). It started empty, because the local
  database had no applications. The local `db` container still runs, unused.
- `.env` holds the Neon values. Never print them. `REMOTE_DATABASE_URL` there refers to `DATABASE_URL_UNPOOLED`.
  `DATABASE_URL` is the same live database, so `npm run dev` changes real data.
- **job-listing-app runs on Neon too** (checkout in `../job-listing-app`, on `main`): project `job-listing-app`
  (`lingering-scene-36456472`), same organization and region. Its data was copied on 2026-12-28 and every table matched.
  Its local `db` container still runs, unused, with the old data.
- Both folders have a `backup-before-neon.dump` of the local databases (not in Git).
- The daily scan is off on purpose: scans start only from **Scan now**.
- The Neon work here is on `claude/zealous-bohr-yezakh`, not merged into `main`, and has no pull request.
- Being checked: that the Neon database sleeps after 5 idle minutes and wakes for the app.

On the owner's computer (WSL):

- Node is not installed. Run npm through Docker:
  `docker run --rm -u $(id -u):$(id -g) -e HOME=/tmp -v "$PWD":/w -w /w node:22-alpine npm test`
- The Neon CLI is `~/.local/bin/neon`, already signed in. `neon init` and `neon plugins` fail without Node.
- The Neon plugin for Claude Code is installed, and its MCP server is signed in. It can change the live database.
