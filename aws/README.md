# Host the databases on AWS

Puts the databases of job-tracker and [job-listing-app](https://github.com/softwareofchoice/job-listing-app) on one
small Amazon RDS server. The apps keep running on your own computers and all use the same data.

It costs about $18 a month in US East at the prices of late 2026: about $12 for the server, $2.30 for 20 GB of storage
and $3.65 for the public address. [Check current prices](https://aws.amazon.com/rds/postgresql/pricing/), and set a
[budget alert](https://console.aws.amazon.com/costmanagement/home#/budgets) first.

The server has a public address, but only accepts connections from the IP address you give it, and only encrypted ones.

Run the commands in the job-tracker folder unless a step says otherwise. They need Docker, and Mac, Linux or WSL.

## 1. Create the server

1. Find your public address at <https://checkip.amazonaws.com>.
2. In the [CloudFormation console](https://console.aws.amazon.com/cloudformation/home#/stacks/create), choose a region
   near you, then **Upload a template file** and select `aws/database.yaml`.
3. Name the stack `job-apps-db`. Fill in your address followed by `/32`, and a long password that you save in a password
   manager.
4. Create the stack and wait about 10 minutes. The **Outputs** tab shows the host name. Use it for `HOST` below.

It uses the region's default VPC, which every account has unless it was deleted.

## 2. Create the databases

This asks for the password from step 1, then for a new password for each app, twice. Use only letters and digits.

```bash
docker run --rm -it -v "$PWD:/w:ro" -w /w postgres:17-alpine psql "postgres://postgres@HOST:5432/postgres?sslmode=verify-full&sslrootcert=db/aws-rds-ca.pem" -f aws/create-databases.sql
```

## 3. Copy your existing data

Skip this to start empty. Stop the app, save its data to a file, then load that file. Loading asks for the job-tracker
password.

```bash
docker compose stop app
docker compose exec -T db pg_dump -U jobtracker -Fc --no-owner --no-acl jobtracker > backup.dump
docker run --rm -it -v "$PWD:/w:ro" -w /w postgres:17-alpine pg_restore --no-owner --no-acl --clean --if-exists --exit-on-error --single-transaction -d "postgres://jobtracker@HOST:5432/jobtracker?sslmode=verify-full&sslrootcert=db/aws-rds-ca.pem" backup.dump
```

Do the same in the job-listing-app folder, with its own password:

```bash
docker compose stop app
docker compose exec -T db pg_dump -U joblistings -Fc --no-owner --no-acl joblistings > backup.dump
docker run --rm -it -v "$PWD:/w:ro" -w /w postgres:17-alpine pg_restore --no-owner --no-acl --clean --if-exists --exit-on-error --single-transaction -d "postgres://joblistings@HOST:5432/joblistings?sslmode=verify-full&sslrootcert=db/aws-rds-ca.pem" backup.dump
```

`--clean` replaces what is in the AWS database, so only run this before you start using it.

## 4. Point the apps at it

In job-tracker's `.env`:

```bash
REMOTE_DATABASE_URL='postgres://jobtracker:PASSWORD@HOST:5432/jobtracker?sslmode=verify-full&sslrootcert=db/aws-rds-ca.pem'
```

In job-listing-app's `.env`:

```bash
REMOTE_DATABASE_URL='postgres://joblistings:PASSWORD@HOST:5432/joblistings?sslmode=verify-full&sslrootcert=db/aws-rds-ca.pem'
```

Then run this in both folders:

```bash
docker compose up --build -d
```

The local database keeps running but is no longer used. Remove `REMOTE_DATABASE_URL` and run the same command to go
back to it. Outside Docker, use the same address as `DATABASE_URL`.

## More than one computer

Repeat step 4 on each one. If it is on another network, also allow its address: in the stack's security group, add an
inbound rule for PostgreSQL from that address.

Only one scan runs at a time, whichever computer starts it, and the daily scan runs once a day. The settings and resume
are still files on each computer. **Use the same `config.yaml` and resume everywhere**, or each scan closes jobs that
only match the other computer's settings, and pays to rank jobs again.

## If the apps stop connecting

`docker compose logs app` shows a timeout when your internet provider has changed your address. Look it up again, then
in CloudFormation choose the stack, **Update**, **Use existing template**, and enter the new address. Leave the password
as it is.

## Backups and removal

AWS makes a backup every day and keeps them for the number of days you chose. To remove everything, turn off
**Deletion protection** for the database in the RDS console, then delete the stack. AWS keeps a final snapshot, which
costs a little until you delete it too.
