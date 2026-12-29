-- Read-only audit for the project owner. Run AFTER migration 004.
-- Inspect every result; do not share personal data or credentials.
select tablename, rowsecurity as rls_enabled,
       has_table_privilege('anon',format('public.%I',tablename),'SELECT') as anon_can_select,
       has_table_privilege('authenticated',format('public.%I',tablename),'SELECT') as authenticated_can_select
from pg_tables where schemaname='public' and tablename in
 ('reviewers','review_objects','design_issues','issue_attachments','issue_comments','issue_history')
order by tablename;

select id, public, file_size_limit, allowed_mime_types from storage.buckets
where id='review-attachments';

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where (schemaname='public' and tablename in
 ('reviewers','review_objects','design_issues','issue_attachments','issue_comments','issue_history'))
 or (schemaname='storage' and tablename='objects')
order by schemaname,tablename,policyname;

select p.proname, has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where (n.nspname='public' and p.proname in ('register_review_object','review_issue_decision','edit_review_issue'))
   or (n.nspname='review_private' and p.proname='can_upload_review_image');

select has_any_column_privilege('authenticated','public.issue_comments','INSERT') as discussions_writable;

-- Aggregate only: identify orphan uploads for manual maintenance; do not delete here.
select count(*) as orphan_uploads from storage.objects s
where s.bucket_id='review-attachments' and not exists
 (select 1 from public.issue_attachments a where a.storage_path=s.name);
