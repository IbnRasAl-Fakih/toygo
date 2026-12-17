begin;
create table public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  organization text not null check (char_length(btrim(organization)) between 2 and 150),
  contact_name text not null check (char_length(btrim(contact_name)) between 2 and 100),
  phone text not null check (char_length(btrim(phone)) between 7 and 30),
  email text not null check (char_length(btrim(email)) between 5 and 254),
  city text not null check (char_length(btrim(city)) between 2 and 100),
  category text not null check (char_length(btrim(category)) between 2 and 100),
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'SUBMITTED' check (status in ('SUBMITTED','IN_PROGRESS','APPROVED','REJECTED')),
  admin_note text not null default '' check (char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
alter table public.partner_applications enable row level security;
revoke all on public.partner_applications from public, anon, authenticated;
grant select on public.partner_applications to authenticated;
grant update (status, admin_note, updated_at, updated_by) on public.partner_applications to authenticated;
create policy partner_applications_admin_read on public.partner_applications for select to authenticated using ((select review_private.is_admin()));
create policy partner_applications_admin_update on public.partner_applications for update to authenticated using ((select review_private.is_admin())) with check ((select review_private.is_admin()) and updated_by = auth.uid());
create function public.submit_partner_application(p_organization text, p_contact_name text, p_phone text, p_email text, p_city text, p_category text, p_message text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or p_phone !~ '^[+0-9 ()-]{7,30}$' then raise exception 'Invalid contact details'; end if;
  insert into public.partner_applications (organization,contact_name,phone,email,city,category,message)
  values (btrim(p_organization),btrim(p_contact_name),btrim(p_phone),btrim(p_email),btrim(p_city),btrim(p_category),btrim(coalesce(p_message,'')));
end $$;
revoke all on function public.submit_partner_application(text,text,text,text,text,text,text) from public;
grant execute on function public.submit_partner_application(text,text,text,text,text,text,text) to anon, authenticated;
commit;
