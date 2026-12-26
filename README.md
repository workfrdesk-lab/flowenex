# Flowenex Clone

## Setup
1. Copy `.env.example` to `.env.local` and change both MySQL passwords to strong private values. Set `DATABASE_URL` to use the same MySQL host, port, user, password, and database, or leave it blank to use the `MYSQL_*` settings.
2. Start MySQL: `docker compose up -d mysql`. Docker applies `db/schema.sql` on the first database startup.
3. Install dependencies in this folder: `npm ci`.
4. Start the website: `npm run dev -- --port 3001`.
5. Open `/setup` once to enter the site name, admin username, and a password of at least 12 characters.
6. Sign in at `/logingin`; manage site sections, projects, and contact details at `/admin`.

The application creates the configured MySQL database if it does not exist, then applies the idempotent schema on startup. The configured MySQL user needs permission to create databases; alternatively, create the database manually and grant that user access.

The default database connection is `localhost:3306`. When using Docker Compose, set `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD` in `.env.local` before starting the MySQL service.
