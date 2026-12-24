-- Creates a user and a database for each app. Run once with psql as the "postgres" user.
-- It asks for a new password for each app.
\set ON_ERROR_STOP on

CREATE ROLE jobtracker LOGIN;
CREATE ROLE joblistings LOGIN;
\echo 'Choose a password for job-tracker (letters and digits only)'
\password jobtracker
\echo 'Choose a password for job-listing-app (letters and digits only)'
\password joblistings

-- RDS's "postgres" user is not a full superuser, so it must be a member to give a database away.
GRANT jobtracker, joblistings TO CURRENT_USER;
CREATE DATABASE jobtracker OWNER jobtracker;
CREATE DATABASE joblistings OWNER joblistings;
REVOKE CONNECT ON DATABASE jobtracker, joblistings FROM PUBLIC;
