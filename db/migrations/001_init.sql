-- Creates the initial tables. Safe to run more than once.

CREATE TABLE IF NOT EXISTS applications (
	id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	job_title    text NOT NULL,
	company_name text NOT NULL,
	applied_on   date NOT NULL,
	url          text,
	created_at   timestamptz NOT NULL DEFAULT now(),
	updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS applications_applied_on_idx ON applications (applied_on DESC, id DESC);

-- Files live in their own table so listing applications never reads file contents.
CREATE TABLE IF NOT EXISTS application_files (
	application_id integer NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
	kind           text NOT NULL CHECK (kind IN ('application', 'resume')),
	filename       text NOT NULL,
	mime_type      text NOT NULL,
	data           bytea NOT NULL,
	PRIMARY KEY (application_id, kind)
);
