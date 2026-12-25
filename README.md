# Flowenex Clone

## Setup
1. Copy `.env.example` to `.env.local`; set a strong `POSTGRES_PASSWORD` and the matching `DATABASE_URL`.
2. Start PostgreSQL: `docker compose up -d postgres`. Docker applies `db/schema.sql` on the first database startup.
3. Install dependencies in this folder: `npm ci`.
4. Start the website: `npm run dev -- --port 3001`.
5. Open `/setup` once to enter the site name, admin username, and a password of at least 12 characters.
6. Sign in at `/logingin`; manage site sections, projects, and contact details at `/admin`.

The first successful click on **Complete setup** now initializes the PostgreSQL database automatically. It uses `DATABASE_URL` when present; otherwise it builds a local connection from the `POSTGRES_*` variables, connects to the maintenance `postgres` database, creates the target database if missing, applies `db/schema.sql`, and then creates the administrator/site records.

The PostgreSQL user must have permission to create databases (`CREATEDB`). The application cannot start PostgreSQL itself.

