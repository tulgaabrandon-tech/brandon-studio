-- BrandOn Studio: storage for work images (run once in the SQL Editor).
-- A private bucket: images open only for people logged in to the studio, through short-lived links.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work', 'work', false, 26214400, array['image/png','image/jpeg','image/webp','image/gif','image/svg+xml','image/avif','image/heic'])
on conflict (id) do nothing;

create policy "studio reads work"   on storage.objects for select to authenticated using (bucket_id = 'work');
create policy "studio uploads work" on storage.objects for insert to authenticated with check (bucket_id = 'work');
create policy "studio removes work" on storage.objects for delete to authenticated using (bucket_id = 'work');
