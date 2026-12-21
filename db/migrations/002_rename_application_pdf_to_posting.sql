-- The "application PDF" is now the "job posting PDF". Keeps files already uploaded.
-- Safe to run more than once.

ALTER TABLE application_files DROP CONSTRAINT IF EXISTS application_files_kind_check;

UPDATE application_files SET kind = 'posting' WHERE kind = 'application';

ALTER TABLE application_files
	ADD CONSTRAINT application_files_kind_check CHECK (kind IN ('posting', 'resume'));
