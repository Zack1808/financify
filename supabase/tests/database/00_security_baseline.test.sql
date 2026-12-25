begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

create temporary view tables_without_rls as
  select c.relname::text collate "default" as name
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity;

create temporary view tables_without_forced_rls as
  select c.relname::text collate "default" as name
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relforcerowsecurity;

create temporary view granted_tables_without_policy as
  select c.relname::text collate "default" as name
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind in ('r', 'p')
    and (
      has_table_privilege('anon', c.oid, 'select,insert,update,delete')
      or has_table_privilege('authenticated', c.oid, 'select,insert,update,delete')
    )
    and not exists (select 1 from pg_policy p where p.polrelid = c.oid);

create temporary view views_without_security_invoker as
  select c.relname::text collate "default" as name
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind in ('v', 'm')
    and not coalesce('security_invoker=true' = any (c.reloptions), false);

create temporary view functions_without_pinned_search_path as
  select p.oid::regprocedure::text collate "default" as name, p.prosecdef as security_definer
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and not exists (
      select 1 from unnest(coalesce(p.proconfig, '{}')) setting
      where setting like 'search_path=%'
    );

select is_empty('select name from tables_without_rls', 
  'every table in public has row level security enabled');
select is_empty('select name from tables_without_forced_rls', 
  'every table in public forces row level security');
select is_empty('select name from granted_tables_without_policy',
  'every table anon or authenticated can reach has a policy');
select is_empty('select name from views_without_security_invoker',
  'every view in public is security_invoker');
select is_empty('select name from functions_without_pinned_search_path where security_definer', 
  'every security definer function in public pins its search_path');
select is_empty('select name from functions_without_pinned_search_path',
  'every function in public pins its search_path');

create table public.probe_no_rls (id int);
create table public.probe_granted (id int);
alter table public.probe_granted enable row level security;
alter table public.probe_granted force row level security;
grant select on public.probe_granted to authenticated;
create view public.probe_view as select 1 as one;
create function public.probe_definer() returns int language sql security definer as $$ select 1 $$;

select results_eq('select name from tables_without_rls', $$ values ('probe_no_rls') $$,
  'a table without RLS is caught');
select results_eq('select name from tables_without_forced_rls', $$ values ('probe_no_rls') $$,
  'a table without forced RLS is caught');
select results_eq('select name from granted_tables_without_policy', $$ values ('probe_granted') $$,
  'a granted table without a policy is caught');
select results_eq('select name from views_without_security_invoker', $$ values ('probe_view') $$,
  ' a view that bypasses RLS is caught');
select results_eq('select name from functions_without_pinned_search_path where security_definer',
  $$ values ('probe_definer()') $$,
  'a security definer function without a pinned search_path is caught'
);

alter view public.probe_view set (security_invoker = true);
select is_empty('select name from views_without_security_invoker',
  'a security_invoker view passes');

select * from finish();
rollback;