-- TOYGO Design Review 006: fix attaching images to issues.
-- Run after 001-005 in the SQL Editor. Repeatable. Nothing is deleted.
--
-- Migration 004 made the storage.objects read policy look at issue_attachments,
-- while the issue_attachments insert policy already looked at storage.objects.
-- PostgreSQL rejects that loop: "infinite recursion detected in policy for
-- relation issue_attachments". The file was stored, but never linked to its issue.
begin;

-- Checks the uploaded file without going through the storage.objects policies.
-- Answers only about the caller's own files.
create or replace function review_private.own_review_image_exists(p_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select split_part(p_path,'/',1) = auth.uid()::text
    and exists (select 1 from storage.objects s
      where s.bucket_id = 'review-attachments' and s.name = p_path)
$$;
revoke all on function review_private.own_review_image_exists(text) from public, anon, authenticated;
grant execute on function review_private.own_review_image_exists(text) to authenticated;

drop policy if exists members_attach on public.issue_attachments;
create policy members_attach on public.issue_attachments for insert to authenticated
with check ((select review_private.is_member()) and uploaded_by = (select auth.uid())
  and exists (select 1 from public.design_issues i where i.id = issue_id and i.reviewer_id = (select auth.uid()))
  and review_private.own_review_image_exists(storage_path));

-- Link the images that were uploaded while the bug was present.
insert into public.issue_attachments (issue_id, uploaded_by, storage_path, kind, created_at)
select i.id, i.reviewer_id, s.name, 'example', s.created_at
from storage.objects s
join public.design_issues i
  on i.id::text = split_part(s.name,'/',2) and i.reviewer_id::text = split_part(s.name,'/',1)
where s.bucket_id = 'review-attachments' and s.name ~ '^[^/]+/[^/]+/[^/]+$'
on conflict (storage_path) do nothing;

commit;
