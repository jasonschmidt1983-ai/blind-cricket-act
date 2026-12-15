\set ON_ERROR_STOP on
-- Run only in an empty, disposable PostgreSQL test database.
-- Minimal Auth and Storage fixtures. No real accounts or files.
create role anon;
create role authenticated;
create schema auth;
create schema storage;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('test.uid',true),'')::uuid
$$;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema auth,storage to authenticated,anon;
grant select, insert, update, delete on storage.objects to authenticated,anon;
\ir ../migrations/202612150001_club_library.sql
insert into auth.users values
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002'),
 ('00000000-0000-0000-0000-000000000003');
insert into public.club_members values
 ('00000000-0000-0000-0000-000000000001','admin'),
 ('00000000-0000-0000-0000-000000000002','member');
insert into storage.objects values ('other','Other.pdf');
do $$ begin
  assert exists(select from storage.buckets where id='club-documents' and not public
    and file_size_limit=10485760 and allowed_mime_types=array['application/pdf']);
end $$;
set role authenticated;
set test.uid='00000000-0000-0000-0000-000000000001';
insert into storage.objects values ('club-documents','Training notes.pdf');
do $$ begin
  begin
    insert into storage.objects values ('club-documents','Wrong.txt');
    raise exception 'Invalid name accepted';
  exception when insufficient_privilege then null; end;
  delete from storage.objects;
  assert not found;
end $$;
set test.uid='00000000-0000-0000-0000-000000000002';
do $$ begin
  assert (select count(*) from public.club_members)=1;
  assert (select count(*) from storage.objects)=1;
  assert (select name from storage.objects)='Training notes.pdf';
  begin
    update public.club_members set role='admin';
    raise exception 'Member could change role';
  exception when insufficient_privilege then null; end;
  begin
    insert into storage.objects values ('club-documents','Not permitted.pdf');
    raise exception 'Member could upload';
  exception when insufficient_privilege then null; end;
  update storage.objects set name='Changed.pdf';
  assert not found;
end $$;
set test.uid='00000000-0000-0000-0000-000000000003';
do $$ begin
  assert not exists(select from storage.objects);
  assert not exists(select from public.club_members);
end $$;
reset role;
delete from public.club_members where role='member';
set role authenticated;
set test.uid='00000000-0000-0000-0000-000000000002';
do $$ begin assert not exists(select from storage.objects); end $$;
reset role;
set role anon;
do $$ begin
  assert not exists(select from storage.objects);
  begin
    insert into storage.objects values ('club-documents','Public.pdf');
    raise exception 'Anonymous upload permitted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
