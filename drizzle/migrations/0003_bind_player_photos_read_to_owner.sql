drop policy if exists "player photos read" on storage.objects;

create policy "player photos read"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'player-photos'
  and (
    (storage.foldername(name))[1] = (auth.uid())::text
    or has_role(auth.uid(), 'admin'::app_role)
  )
);