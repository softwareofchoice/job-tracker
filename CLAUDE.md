# job-tracker

A SvelteKit and Postgres app with two parts:

- **Applications**: a record of jobs applied for, with the posting PDF and the resume used.
- **Find jobs** (`/jobs`): the pages of [job-listing-app](https://github.com/softwareofchoice/job-listing-app), a
  separate Python REST API that finds and ranks jobs. All of its UI belongs here.

`README.md` covers setup, Docker, the database and checks. It is the place for user-facing instructions.

## Where things are

- `src/lib/server/listings.ts`: every call to the job-listing-app API. `src/lib/listings.ts`: its types and text.
  When the API changes, update these together with `app/api.py` there.
- `src/lib/server/applications.ts`: all SQL. `validation.ts`: form and file checks.
- `src/env.ts`: environment variables. Compose sets `DATABASE_URL` and `JOB_LISTINGS_URL` itself, because the values in
  `.env` are for running outside Docker.
- `db/migrations`: numbered SQL files, applied at startup. Never edit one that has been merged; add a new file that is
  safe to run twice.

## Decisions to keep

- There is no login, so ports are only published on `127.0.0.1`.
- The browser never calls job-listing-app. The server does, and SvelteKit refuses form posts from other websites.
- Everything except Find jobs must work while job-listing-app is off.
- Both apps declare the Docker network `job-apps`, so they can start in any order. The warning this prints is expected.
- Forms also work without JavaScript.

- `REMOTE_DATABASE_URL` points Compose at a hosted database (`docs/neon.md`, for both apps). Neon only sleeps when nothing
  uses it, so idle connections are closed and nothing may query on a timer.

## Conventions

- Svelte 5 runes, tabs, few comments, plain words in messages to the user.
- Before committing: `npm run check` and `npm test`.
- Do not open pull requests unless asked.
