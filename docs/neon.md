# Host the databases on Neon

[Neon](https://neon.com) is a hosted Postgres that sleeps when nothing uses it and wakes when an app connects. This
guide moves the data of job-tracker and [job-listing-app](https://github.com/softwareofchoice/job-listing-app) there. The
apps keep running on your own computers and all use the same data.

The [free plan](https://neon.com/faqs/free-plan-limits-and-quotas) gives each project 1 GB of storage, 5 GB of downloads
a month and about 400 hours awake a month at the smallest size. If the hours or downloads run out, that database stops
until the next month. Your resumes, posting PDFs and job list will be stored on Neon's servers.

The commands need Docker, and Mac, Linux or WSL.

## 1. Create two projects

Each app needs its own, because both use a table with the same name.

1. Sign up at <https://console.neon.tech>.
2. Create a project called `job-tracker`. Choose Postgres 17 and a region near you.
3. Choose **Connect**, turn **Connection pooling** off, and copy the connection string. It looks like this:

   ```
   postgresql://neondb_owner:PASSWORD@ep-example-123456.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   ```

4. Do the same for a second project called `job-listing-app`.

The host name must not contain `-pooler`: job-listing-app keeps one connection for a whole scan, which pooling breaks.
Keep `channel_binding=require` at the end. It makes the apps refuse a server that only pretends to be yours.

The string contains the password, so treat it like one.

## 2. Copy your existing data

Skip this to start empty. In the job-tracker folder, stop the app and save its data to a file:

```bash
docker compose stop app
```

```bash
docker compose exec -T db pg_dump -U jobtracker -Fc --no-owner --no-acl jobtracker > backup.dump
```

Then load it. Put the connection string of the `job-tracker` project between the single quotes:

```bash
docker run --rm -i postgres:17-alpine pg_restore --no-owner --no-acl --clean --if-exists --exit-on-error --single-transaction -d 'CONNECTION_STRING' < backup.dump
```

In the job-listing-app folder, do the same with the connection string of the `job-listing-app` project:

```bash
docker compose stop app
```

```bash
docker compose exec -T db pg_dump -U joblistings -Fc --no-owner --no-acl joblistings > backup.dump
```

```bash
docker run --rm -i postgres:17-alpine pg_restore --no-owner --no-acl --clean --if-exists --exit-on-error --single-transaction -d 'CONNECTION_STRING' < backup.dump
```

`--clean` replaces what is in the Neon database, so only run this before you start using it.

## 3. Point the apps at it

Add this line to the `.env` file of each app, with that app's own connection string between the single quotes:

```bash
REMOTE_DATABASE_URL='CONNECTION_STRING'
```

Then run this in both folders:

```bash
docker compose up --build -d
```

The local databases keep running but are no longer used. To go back to them, remove the line and run the same command.
Changes made while using Neon stay on Neon. Outside Docker, use the connection string as `DATABASE_URL`.

## Sleeping

A database sleeps after 5 minutes without use, so the first page after a break takes a little longer. It wakes when an app
starts, when you open a page that needs it, and during a scan. The daily scan wakes it once a day if you turn it on.

## More than one computer

Repeat step 3 on each one. Only one scan runs at a time, whichever computer starts it. The settings and resume are still
files on each computer. **Use the same `config.yaml` and resume everywhere**, or each scan closes jobs that only match
the other computer's settings, and pays to rank jobs again.

## Backups

The free plan can only go back 6 hours, so save a copy now and then, with each app's connection string:

```bash
docker run --rm postgres:17-alpine pg_dump -Fc --no-owner --no-acl 'CONNECTION_STRING' > backup.dump
```
