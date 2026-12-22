begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

create temporary table pings_before as
  select coalesce(max(ping_count), 0) as ping_count from public.heartbeat;

set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select isnt(public.keep_alive(), null, 'visitors (the keep-alive job) can call keep_alive()');
select lives_ok($$ select public.keep_alive() $$, 'calling it again works');

select throws_ok(
  $$ select * from public.heartbeat $$,
  '42501', null,
  'visitors cannot read the heartbeat table directly'
);

select throws_ok(
  $$ delete from public.heartbeat $$,
  '42501', null,
  'visitors cannot change the heartbeat table directly'
);

reset role;

select results_eq(
  $$ select count(*)::int, max(h.ping_count - b.ping_count)::int
     from public.heartbeat h, pings_before b $$,
  $$ values (1, 2) $$,
  'every call updates the same single row and counts the pings'
);

select function_privs_are(
  'public', 'keep_alive', array[]::text[], 'authenticated', array[]::text[],
  'signed-in users have no reason to call keep_alive()'
);

select * from finish();
rollback;