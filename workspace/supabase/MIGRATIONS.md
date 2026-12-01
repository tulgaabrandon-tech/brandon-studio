# Database changes

Each file in `migrations/` runs once on the live database, in name order, the next time `main` is pushed
(see `.github/workflows/supabase.yml`). Supabase remembers which ones already ran.

- Name new files `YYYYMMDDHHMMSS_what_it_does.sql`.
- Write them so running twice does no harm (`create or replace`, `if not exists`).
- Never put one-off scripts there, like `reset.sql`: those are run by hand on purpose.

The older setup files (`schema.sql`, `storage.sql`, `merge.sql`) were run by hand before this folder existed.
