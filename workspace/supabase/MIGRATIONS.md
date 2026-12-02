# Database changes

Files in `migrations/` are applied to the live database by `bash workspace/supabase/deploy.sh db`
(or `deploy.sh` with no argument, which also deploys the Telegram functions).

- Name new files `YYYYMMDDHHMMSS_what_it_does.sql`. The part after the first `_` is the migration's name:
  the script applies a file only when no migration with that name exists on the live database.
- Write them so running twice does no harm (`create or replace`, `if not exists`).
- Never put one-off scripts there, like `reset.sql`: those are run by hand on purpose.

The older setup files (`schema.sql`, `storage.sql`, `merge.sql`) were run by hand before this folder existed.
`merge.sql` is also the first migration, `save_only_changes`, applied on 2 Dec 2026.
