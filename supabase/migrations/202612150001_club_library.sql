-- For a dedicated club project. Do not combine with broad storage policies.
begin;
create table public.club_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','admin'))
);
alter table public.club_members enable row level security;
revoke all on public.club_members from public, anon, authenticated;
grant select on public.club_members to authenticated;
create policy read_own_membership on public.club_members
  for select to authenticated using (user_id = (select auth.uid()));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('club-documents','club-documents',false,10485760,array['application/pdf']);

create policy members_read_documents on storage.objects
  for select to authenticated using (
    bucket_id = 'club-documents' and exists (
      select 1 from public.club_members where user_id = (select auth.uid())
    )
  );
create policy admins_add_documents on storage.objects
  for insert to authenticated with check (
    bucket_id = 'club-documents'
    and name ~ '^[A-Za-z0-9][A-Za-z0-9 _-]{0,89}[.]pdf$'
    and exists (
      select 1 from public.club_members
      where user_id = (select auth.uid()) and role = 'admin'
    )
  );
-- No browser writes to membership and no browser overwrite or deletion.
commit;
