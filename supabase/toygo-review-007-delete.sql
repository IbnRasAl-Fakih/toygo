-- TOYGO Design Review 007: admins can delete issues.
-- Run after 001-006 in the SQL Editor. Repeatable. Running it deletes nothing.
begin;

-- Deletes the issue with its history, comments and attachment records.
-- Returns the paths of its files: the browser then removes them through the
-- Storage API, because Supabase does not allow deleting files with SQL.
-- Returns null when the issue no longer exists.
create or replace function public.delete_review_issue(p_issue_id uuid)
returns text[] language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_paths text[];
begin
  if not review_private.is_admin() then
    raise exception 'Only an admin can delete issues' using errcode = '42501';
  end if;
  select i.id into v_id from public.design_issues i where i.id = p_issue_id for update;
  if not found then return null; end if;
  select coalesce(array_agg(s.name), array[]::text[]) into v_paths
    from storage.objects s
    where s.bucket_id = 'review-attachments' and split_part(s.name,'/',2) = v_id::text;
  delete from public.issue_attachments a where a.issue_id = v_id;
  delete from public.issue_comments c where c.issue_id = v_id;
  delete from public.issue_history h where h.issue_id = v_id;
  delete from public.design_issues i where i.id = v_id;
  return v_paths;
end;
$$;
revoke all on function public.delete_review_issue(uuid) from public, anon, authenticated;
grant execute on function public.delete_review_issue(uuid) to authenticated;

-- An admin can remove only files whose issue is already deleted.
drop policy if exists toygo_review_storage_delete on storage.objects;
create policy toygo_review_storage_delete on storage.objects for delete to authenticated
using (bucket_id = 'review-attachments' and (select review_private.is_admin())
  and not exists (select 1 from public.design_issues i where i.id::text = split_part(name,'/',2)));

-- Same read rule as in 004, plus admins: the Storage API must see a file to delete it.
drop policy if exists toygo_review_storage_read on storage.objects;
create policy toygo_review_storage_read on storage.objects for select to authenticated
using (bucket_id = 'review-attachments' and (select review_private.is_member())
  and ((select review_private.is_admin())
       or split_part(name,'/',1) = (select auth.uid())::text
       or exists (select 1 from public.issue_attachments a where a.storage_path = name)));

commit;
