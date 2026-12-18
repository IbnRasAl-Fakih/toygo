-- Self-registration for confirmed-email review participants.
-- Prerequisite: review migrations 001–004. Run once in the Supabase SQL Editor.
begin;
create or replace function public.review_join()
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_id uuid := auth.uid();
  v_name text;
  v_email text;
  v_active boolean;
begin
  if v_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select u.email, nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'display_name'), '')
    into v_email, v_name
    from auth.users u
    where u.id = v_id and u.email_confirmed_at is not null
      and u.email is not null and coalesce(u.is_anonymous, false) = false;
  if not found then
    raise exception 'Confirmed email required' using errcode = '42501';
  end if;

  insert into public.reviewers (id, display_name, role, is_active)
    values (v_id, pg_catalog.left(coalesce(v_name, nullif(pg_catalog.split_part(v_email, '@', 1), ''), 'Участник'), 100), 'reviewer', true)
    on conflict (id) do nothing;

  select r.is_active into v_active from public.reviewers r where r.id = v_id;
  return coalesce(v_active, false);
end;
$function$;
revoke all on function public.review_join() from public, anon, authenticated;
grant execute on function public.review_join() to authenticated;
commit;
