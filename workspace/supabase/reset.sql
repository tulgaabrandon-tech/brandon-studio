-- BrandOn Studio: start over with an empty studio. Paste this whole file into Supabase > SQL Editor and press Run.
-- It cannot be undone. Export a spreadsheet first (Team settings > Backup) if you want a copy.
--
-- Clears:  every client, project, task, announcement and planner event, and every person's PIN.
-- Keeps:   the team (names, roles, colours, finance access, Telegram links) and all of Finance.
-- Images:  uploaded work images live in Storage and are not removed here. See the last note below.

begin;

-- 1. All work: clients, projects, tasks, announcements, planner events, and the app's internal markers
delete from public.docs where col in ('clients', 'projects', 'tasks', 'ann', 'events', 'meta', 'locks');

-- 2. Every PIN, and any half-finished Telegram link code. Each person creates a new PIN next time they open the studio.
update public.docs set data = data - 'pinHash' - 'tgCode' where col = 'people';

-- 3. Tulgaa is the super admin: opens anyone's account without their PIN and manages the team.
update public.docs set data = data || '{"admin":true}'::jsonb where col = 'people' and id = 'tulgaa';
-- Nobody else is an admin
update public.docs set data = data - 'admin' where col = 'people' and id <> 'tulgaa';

commit;

-- Check: should list the team, with admin only on Tulgaa and no PINs
select id, data->>'name' as name, data->>'role' as role, data ? 'pinHash' as has_pin, coalesce((data->>'admin')::boolean, false) as admin
from public.docs where col = 'people' order by id;

-- Work images: Supabase does not let SQL delete Storage files. To clear them:
-- Supabase > Storage > work > select all files and folders > Delete.
