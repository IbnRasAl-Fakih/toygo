-- TOYGO Design Review 004: hardening. Run after 001-003 in SQL Editor.
-- No rows or attachments are deleted. Repeatable.
begin;

do $$ begin
  if not exists (select 1 from storage.buckets where id = 'review-attachments') then
    raise exception 'Create the review-attachments bucket first';
  end if;
end $$;

update storage.buckets
set public = false, file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp']::text[]
where id = 'review-attachments';

-- Discussions take place outside TOYGO. Preserve existing discussion records.
revoke insert on public.issue_comments from public, anon, authenticated;
revoke insert (issue_id, body) on public.issue_comments from public, anon, authenticated;
drop policy if exists members_comment on public.issue_comments;

-- Validate and serialize upload authorization per issue, including orphaned uploads.
-- Existing files remain readable; an issue with >=3 files cannot accept new files.
create or replace function review_private.can_upload_review_image(p_name text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid(); issue_id uuid;
begin
  if not review_private.is_member() or uid is null or p_name is null then return false; end if;
  if p_name !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$' then return false; end if;
  if split_part(p_name,'/',1) <> uid::text then return false; end if;
  select i.id into issue_id from public.design_issues i
    where i.id::text = split_part(p_name,'/',2) and i.reviewer_id = uid
    for update;
  if not found then return false; end if;
  return (select count(*) from storage.objects s
    where s.bucket_id = 'review-attachments'
      and split_part(s.name,'/',1) = uid::text
      and split_part(s.name,'/',2) = issue_id::text) < 3;
end $$;
revoke all on function review_private.can_upload_review_image(text) from public, anon, authenticated;
grant execute on function review_private.can_upload_review_image(text) to authenticated;

drop policy if exists toygo_review_storage_upload on storage.objects;
create policy toygo_review_storage_upload on storage.objects for insert to authenticated
with check (bucket_id = 'review-attachments' and review_private.can_upload_review_image(name));

-- Other members can read submitted attachments, but not unlinked/orphaned files.
-- Uploaders need to read their own newly uploaded object to attach its metadata.
drop policy if exists toygo_review_storage_read on storage.objects;
create policy toygo_review_storage_read on storage.objects for select to authenticated
using (bucket_id = 'review-attachments' and (select review_private.is_member())
  and (split_part(name,'/',1) = (select auth.uid())::text
       or exists (select 1 from public.issue_attachments a where a.storage_path = name)));

commit;
