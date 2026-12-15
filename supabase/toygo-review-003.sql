-- TOYGO Design Review 003: author confirmation / return to work.
-- Run after 001 and 002. No data is deleted; existing admin permissions remain.
begin;
create or replace function public.review_issue_decision(
  p_issue_id uuid, p_expected_status text, p_decision text
) returns public.design_issues
language plpgsql security definer set search_path = '' as $$
declare issue public.design_issues;
begin
  if not review_private.is_member() then
    raise exception 'Review membership required' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('closed','in_progress')
     or p_expected_status is null or p_expected_status not in ('fixed','recheck') then
    raise exception 'Invalid review decision' using errcode = '22023';
  end if;
  select * into issue from public.design_issues
    where id = p_issue_id and reviewer_id = auth.uid() for update;
  if not found then
    raise exception 'Only the author can confirm this issue' using errcode = '42501';
  end if;
  if issue.status is distinct from p_expected_status then
    raise exception 'Issue status has changed. Reopen the issue.' using errcode = '40001';
  end if;
  update public.design_issues set status = p_decision
    where id = issue.id returning * into issue;
  return issue;
end;
$$;
revoke all on function public.review_issue_decision(uuid,text,text) from public, anon, authenticated;
grant execute on function public.review_issue_decision(uuid,text,text) to authenticated;
commit;
