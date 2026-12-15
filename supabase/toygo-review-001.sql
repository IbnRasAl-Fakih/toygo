-- TOYGO Design Review / 001 - initial schema for a NEW Supabase project
-- Run once in the SQL Editor. The private bucket is created in the Dashboard.
begin;

create schema review_private;
revoke all on schema review_private from public, anon, authenticated;
grant usage on schema review_private to authenticated;

create table public.reviewers (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  role text not null default 'reviewer' check (role in ('reviewer','admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.review_objects (
  id uuid primary key default gen_random_uuid(),
  object_key text not null unique check (object_key ~ '^[a-z0-9]+([._-][a-z0-9]+)*$'),
  portal text not null check (portal in ('client','partner','admin','shared')),
  page text not null,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.design_issues (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references public.review_objects(id) on delete restrict,
  reviewer_id uuid not null default auth.uid() references public.reviewers(id) on delete restrict,
  type text not null check (type in ('bug','improvement','question')),
  comment text not null check (char_length(btrim(comment)) between 1 and 5000),
  status text not null default 'new' check (status in ('new','in_progress','fixed','recheck','closed')),
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  design_version text not null default 'v18' check (char_length(btrim(design_version)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.issue_attachments (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.design_issues(id) on delete restrict,
  uploaded_by uuid not null default auth.uid() references public.reviewers(id) on delete restrict,
  storage_path text not null unique,
  kind text not null default 'example' check (kind in ('example','snapshot')),
  created_at timestamptz not null default now(),
  check (split_part(storage_path,'/',1) = uploaded_by::text
     and split_part(storage_path,'/',2) = issue_id::text
     and storage_path ~ '^[^/]+/[^/]+/[^/]+$')
);

create table public.issue_comments (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.design_issues(id) on delete restrict,
  reviewer_id uuid not null default auth.uid() references public.reviewers(id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table public.issue_history (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.design_issues(id) on delete restrict,
  actor_id uuid references public.reviewers(id) on delete restrict,
  action text not null check (action in ('created','updated')),
  old_status text,
  new_status text not null,
  old_priority text,
  new_priority text not null,
  created_at timestamptz not null default now()
);

create index design_issues_object_idx on public.design_issues(object_id, created_at desc);
create index design_issues_reviewer_idx on public.design_issues(reviewer_id);
create index design_issues_status_idx on public.design_issues(status, created_at desc);
create index issue_attachments_issue_idx on public.issue_attachments(issue_id);
create index issue_comments_issue_idx on public.issue_comments(issue_id, created_at);
create index issue_history_issue_idx on public.issue_history(issue_id, created_at);

-- Membership is explicitly assigned by the project owner in the Dashboard.
create function review_private.is_member() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.reviewers where id = auth.uid() and is_active) $$;
create function review_private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.reviewers where id = auth.uid() and is_active and role = 'admin') $$;
revoke all on function review_private.is_member(), review_private.is_admin() from public, anon, authenticated;
grant execute on function review_private.is_member(), review_private.is_admin() to authenticated;

-- Limit API privileges explicitly, including on projects with default grants.
do $$
declare t text;
begin
  foreach t in array array['reviewers','review_objects','design_issues','issue_attachments','issue_comments','issue_history'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated',t);
    execute format('grant select on table public.%I to authenticated',t);
    execute format('create policy members_read on public.%I for select to authenticated using ((select review_private.is_member()))',t);
  end loop;
end $$;

grant insert (object_id, type, comment, design_version) on public.design_issues to authenticated;
grant update (status, priority) on public.design_issues to authenticated;
grant insert (issue_id, storage_path, kind) on public.issue_attachments to authenticated;
grant insert (issue_id, body) on public.issue_comments to authenticated;

create policy members_create_issue on public.design_issues for insert to authenticated
with check ((select review_private.is_member()) and reviewer_id = (select auth.uid())
  and exists(select 1 from public.review_objects o where o.id = object_id and o.is_active));
create policy admins_update_issue on public.design_issues for update to authenticated
using ((select review_private.is_admin())) with check ((select review_private.is_admin()));
create policy members_comment on public.issue_comments for insert to authenticated
with check ((select review_private.is_member()) and reviewer_id = (select auth.uid()));

-- Attachment path: <reviewer UUID>/<issue UUID>/<random file name>.
-- Create the issue first, upload the image second, insert its metadata third.
create policy members_attach on public.issue_attachments for insert to authenticated
with check ((select review_private.is_member()) and uploaded_by = (select auth.uid())
  and exists(select 1 from public.design_issues i where i.id = issue_id and i.reviewer_id = (select auth.uid()))
  and exists(select 1 from storage.objects s where s.bucket_id = 'review-attachments' and s.name = storage_path));

create policy toygo_review_storage_read on storage.objects for select to authenticated
using (bucket_id = 'review-attachments' and (select review_private.is_member()));
create policy toygo_review_storage_upload on storage.objects for insert to authenticated
with check (bucket_id = 'review-attachments' and (select review_private.is_member())
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and array_length(storage.foldername(name),1) = 2
  and exists(select 1 from public.design_issues i
    where i.id::text = (storage.foldername(name))[2] and i.reviewer_id = (select auth.uid())));
-- No client-side update/delete policy: submitted files cannot be overwritten or removed by reviewers.

create function review_private.touch_issue() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger touch_issue before update on public.design_issues
for each row execute function review_private.touch_issue();

create function review_private.log_issue() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.issue_history(issue_id, actor_id, action, new_status, new_priority)
      values(new.id, auth.uid(), 'created', new.status, new.priority);
  elsif old.status is distinct from new.status or old.priority is distinct from new.priority then
    insert into public.issue_history(issue_id, actor_id, action, old_status, new_status, old_priority, new_priority)
      values(new.id, auth.uid(), 'updated', old.status, new.status, old.priority, new.priority);
  end if;
  return new;
end $$;
create trigger log_issue after insert or update on public.design_issues
for each row execute function review_private.log_issue();
revoke all on function review_private.touch_issue(), review_private.log_issue() from public, anon, authenticated;

-- Starter objects only. The full registry will be populated during UI integration.
insert into public.review_objects(object_key, portal, page, name) values
 ('client.home.hero','client','Home','Main banner'),
 ('partner.leads.table','partner','Leads','Lead table'),
 ('admin.partners.table','admin','Partners','Partner table');

commit;
