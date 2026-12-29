-- TOYGO Design Review 008: the author can edit an issue while it is still new.
-- Run after 001-007 in the SQL Editor. Repeatable. Existing issues are not changed.
begin;

-- Changes only the type and the comment. The row is locked, so an admin cannot
-- take the issue into work at the same moment. The edit is added to the history.
create or replace function public.edit_review_issue(
  p_issue_id uuid, p_expected_updated timestamptz, p_type text, p_comment text
) returns public.design_issues
language plpgsql security definer set search_path = '' as $$
declare issue public.design_issues;
begin
  if not review_private.is_member() then
    raise exception 'Review membership required' using errcode = '42501';
  end if;
  if p_type is null or p_type not in ('bug','improvement','question')
     or p_comment is null or char_length(btrim(p_comment)) not between 1 and 5000 then
    raise exception 'Invalid issue text' using errcode = '22023';
  end if;
  select * into issue from public.design_issues
    where id = p_issue_id and reviewer_id = auth.uid() for update;
  if not found then
    raise exception 'Only the author can edit this issue' using errcode = '42501';
  end if;
  if issue.status <> 'new' or issue.updated_at is distinct from p_expected_updated then
    raise exception 'The issue has changed. Reopen it.' using errcode = 'PT409';
  end if;
  update public.design_issues set type = p_type, comment = btrim(p_comment)
    where id = issue.id returning * into issue;
  insert into public.issue_history(issue_id, actor_id, action, old_status, new_status, old_priority, new_priority)
    values(issue.id, auth.uid(), 'updated', issue.status, issue.status, issue.priority, issue.priority);
  return issue;
end;
$$;
revoke all on function public.edit_review_issue(uuid,timestamptz,text,text) from public, anon, authenticated;
grant execute on function public.edit_review_issue(uuid,timestamptz,text,text) to authenticated;
commit;
