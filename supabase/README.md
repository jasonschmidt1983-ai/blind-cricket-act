# Club document library

The public site builds and runs with `client/public/club-library.json` set to
`null`. In this state [Members](/client/src/pages/Members.tsx) shows a contact
link. No authentication request goes to Supabase. GitHub Pages serves the
application only. Never commit member lists, documents, secrets or email codes.

## Before enabling

1. Confirm the club project, administrator and first group with the club.
   Use an isolated project. Check cost and data region before provisioning.
   There is no automatic enrolment. Everyone admitted can read **every**
   document. Do not use the library for personal records or safeguarding cases.
2. In [Auth settings](https://supabase.com/docs/guides/auth/auth-email-passwordless),
   enable email and disable public sign-ups and anonymous sign-ins. Change the
   Magic Link template to include the one-time code `{{ .Token }}`. Test the
   club mail sender, expiry, resend limits and delivery to approved addresses.
   Use a short JWT lifetime. Sessions are in memory. A reload requires a new
   code. Do not use shared devices.
3. In a fresh project inspect existing tables, grants and storage policies.
   Do not proceed with other permissive storage policies. PostgreSQL combines
   permissive grants with OR. Apply [the migration](migrations/202612150001_club_library.sql)
   once through the SQL editor or the linked Supabase migration workflow.
   Confirm RLS is on for storage.objects and club_members, the bucket is
   private, and the public schema is available to the Data API.
4. Create confirmed accounts for approved email owners in Auth. From the
   dashboard SQL editor, grant access by verified Auth user ID. Replace the
   placeholder below. Only use admin for designated uploaders.

```sql
insert into public.club_members (user_id, role)
values ('<auth-user-uuid>', 'member');
```

5. For a controlled staging test, replace the null in
   `client/public/club-library.json` with the project URL and its **publishable**
   key only. Everything in this file is public.

```json
{"url":"https://PROJECTREF.supabase.co","publishableKey":"sb_publishable_..."}
```

6. Run `pnpm check`, `pnpm test` and `pnpm build:pages`. Test the generated
   site with approved staging accounts before committing the configuration
   and regenerated docs. Never use a service role key in a client.

## Verification

Run `psql -X -f supabase/fixtures/library.sql` from the repo root against an
**empty disposable local PostgreSQL database only**. This creates roles
and minimal Auth and Storage fixtures, includes the migration, and checks
the role boundaries. Do not run this fixture in Supabase.

In staging, check a signed-out visitor and an authenticated user without
membership cannot see filenames or download a known file. A member should
be able to download but not upload. An admin should be able to upload a
new PDF up to 10 MiB, but cannot replace a file through this app. Check
the empty list, duplicate names, failed delivery, expiry, sign-out and
access removal. Test keyboard navigation and VoiceOver or TalkBack with
a real accessible PDF. Use unique descriptive filenames and tagged PDFs.
Check files for sensitive content and malware before uploading. MIME and
filename restrictions do not scan files.

## Removing access

Delete the membership first, then revoke Auth sessions. Storage checks
membership on each authorised request. Prior downloads, cached content
and any already issued temporary links cannot be recalled by this action.

```sql
delete from public.club_members where user_id = '<auth-user-uuid>';
```

To withdraw a document use the Storage dashboard. For an emergency stop
revoke memberships or storage policies before setting the public config
back to null and rebuilding. Hiding the sign-in form alone does not revoke
backend access.
