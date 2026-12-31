-- BrandOn Studio: connect logins to people. Run by hand in Supabase > SQL Editor. Safe to run again.
-- Do not commit real addresses here: this repo may be public. Replace the example addresses in the SQL Editor only.
--
-- First make Tulgaa's login: Authentication > Users > Add user > Create new user, tick Auto Confirm User.
-- Everyone else can be created inside the app (Team settings > Create login). If you already made
-- their users in Supabase too, this connects them as well.
with team(person_id, email) as (values
  ('tulgaa', 'tulgaa@example.com'),
  ('suvdaa', 'suvdaa@example.com')
)
insert into public.members (person_id, email, user_id, role, admin, must_change)
select t.person_id, lower(t.email), u.id, p.data->>'role', t.person_id = 'tulgaa', t.person_id <> 'tulgaa'
from team t
join public.docs p on p.col = 'people' and p.id = t.person_id
left join auth.users u on lower(u.email) = lower(t.email)
on conflict (person_id) do update
  set email = excluded.email, user_id = coalesce(excluded.user_id, members.user_id);

-- Check: Tulgaa must say has_login = true
select person_id, role, admin, user_id is not null as has_login from public.members order by person_id;
