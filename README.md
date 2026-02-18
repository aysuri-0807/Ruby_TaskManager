# TaskManager

Rails 8 task app with user accounts, login, and per-user todo lists.

## Local setup

1. Install gems:

	`bundle install`

2. Set up database:

	`bin/rails db:create db:migrate`

3. Run server:

	`bin/rails server`

## SQL database setup (PostgreSQL)

Production is configured to use PostgreSQL through `DATABASE_URL`.

Required environment variable:

- `DATABASE_URL`

Optional (defaults to `DATABASE_URL`):

- `CACHE_DATABASE_URL`
- `QUEUE_DATABASE_URL`
- `CABLE_DATABASE_URL`

## Deploy on Render (recommended)

This repo includes a Render Blueprint file at [render.yaml](render.yaml).
You can deploy by choosing **New + > Blueprint** in Render and selecting this repository.

1. Push this project to GitHub.
2. In Render, create a **PostgreSQL** database.
3. Create a **Web Service** from your repo.
4. Set build command:

	`bundle install && bin/rails assets:precompile`

5. Set start command:

	`bundle exec puma -C config/puma.rb`

6. Add environment variables:

- `RAILS_ENV=production`
- `RAILS_MASTER_KEY=<your config/master.key value>`
- `DATABASE_URL=<Render Postgres Internal Database URL>`

7. In Render Shell (or deploy command), run migrations:

	`bin/rails db:migrate`

8. Open the deployed URL and test signup/login/task creation.

## Notes

Deployed URL: https://nimbus-dwan.onrender.com/
- `sqlite3` is still used for local development/test.
- `pg` is included for production PostgreSQL deployments.
