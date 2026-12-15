-- TOYGO Design Review 002: on-demand registration of individual UI elements.
-- Run once after 001. Existing objects, issues and policies remain intact.
begin;
create or replace function public.register_review_object(p_key text, p_portal text, p_page text, p_name text)
returns public.review_objects
language plpgsql security definer set search_path = '' as $$
declare result public.review_objects;
begin
  if not review_private.is_member() then
    raise exception 'Review membership required' using errcode = '42501';
  end if;
  if p_portal is null or p_portal not in ('client','partner','admin')
    or p_key is null or char_length(p_key) > 160
    or p_key !~ '^(client|partner|admin)\.[a-z0-9]+(-[a-z0-9]+)*\.el-[0-9a-f]{16}$'
    or split_part(p_key,'.',1) <> p_portal
    or p_page is null or char_length(btrim(p_page)) not between 1 and 120
    or p_name is null or char_length(btrim(p_name)) not between 1 and 180 then
    raise exception 'Invalid review object' using errcode = '22023';
  end if;
  insert into public.review_objects(object_key,portal,page,name)
    values(p_key,p_portal,btrim(p_page),btrim(p_name))
    on conflict(object_key) do nothing;
  select * into result from public.review_objects where object_key = p_key;
  if not found or not result.is_active then
    raise exception 'Review object is unavailable' using errcode = '42501';
  end if;
  return result;
end;
$$;
revoke all on function public.register_review_object(text,text,text,text) from public, anon, authenticated;
grant execute on function public.register_review_object(text,text,text,text) to authenticated;
commit;
