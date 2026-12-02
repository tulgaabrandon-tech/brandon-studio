-- BrandOn Studio: save only what changed (run once in Supabase > SQL Editor).
-- Without these, when two people save the same task at the same moment, the later save can wipe out the earlier one.
-- The app works without them too: it then saves whole records, as before.
-- Each returns true when it changed a row, false when the row does not exist yet (the app then saves it whole).
-- They run as the signed-in user, so the row level security in schema.sql still applies.

-- Replace some top-level fields, keep the rest
create or replace function public.doc_merge(p_col text, p_id text, p_patch jsonb)
returns boolean language sql security invoker set search_path = public as $$
  with u as (
    update public.docs set data = data || p_patch, updated_at = now()
    where col = p_col and id = p_id returning 1
  ) select exists(select 1 from u);
$$;

-- Add one item to the end of a list inside the record, e.g. a message to a task's thread
create or replace function public.doc_push(p_col text, p_id text, p_path text[], p_item jsonb)
returns boolean language sql security invoker set search_path = public as $$
  with u as (
    update public.docs
    set data = jsonb_set(data, p_path, coalesce(data #> p_path, '[]'::jsonb) || jsonb_build_array(p_item), true), updated_at = now()
    where col = p_col and id = p_id returning 1
  ) select exists(select 1 from u);
$$;

-- Set one value deep inside the record, e.g. who has seen an announcement
create or replace function public.doc_set(p_col text, p_id text, p_path text[], p_value jsonb)
returns boolean language sql security invoker set search_path = public as $$
  with u as (
    update public.docs set data = jsonb_set(data, p_path, p_value, true), updated_at = now()
    where col = p_col and id = p_id returning 1
  ) select exists(select 1 from u);
$$;

grant execute on function public.doc_merge(text, text, jsonb)       to authenticated;
grant execute on function public.doc_push(text, text, text[], jsonb) to authenticated;
grant execute on function public.doc_set(text, text, text[], jsonb)  to authenticated;
