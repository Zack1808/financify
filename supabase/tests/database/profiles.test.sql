begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

insert into auth.users (id, email, raw_user_meta_data)
values
  ('11111111-1111-4111-8111-111111111111', 'ana@example.com',
   '{"display_name": " Ana ", "currency": "usd", "locale": "hr"}'),
  ('22222222-2222-4222-8222-222222222222', 'ben@example.com',
   '{"currency": "euro", "locale": "fr", "display_name": ""}');

select results_eq(
  $$ select display_name, currency::text, locale from public.profiles
     where id = '11111111-1111-4111-8111-111111111111' $$,
  $$ values ('Ana', 'USD', 'hr') $$,
  'sign-up creates a profile from valid metadata, trimmed and upper-cased'
);

select results_eq(
  $$ select display_name, currency::text, locale from public.profiles
     where id = '22222222-2222-4222-8222-222222222222' $$,
  $$ values (null::text, 'EUR', 'en') $$,
  'invalid metadata falls back to the defaults instead of blocking sign-up'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}', true);

select results_eq(
  $$ select id from public.profiles $$,
  $$ values ('11111111-1111-4111-8111-111111111111'::uuid) $$,
  'a user sees only their own profile'
);

select is_empty(
  $$ select 1 from public.profiles where id = '22222222-2222-4222-8222-222222222222' $$,
  'a user cannot read another users''s profile'
);

select lives_ok(
  $$ update public.profiles set currency = 'GBP', locale = 'de', display_name = 'Ana N.'
     where id = '11111111-1111-4111-8111-111111111111' $$,
  'a user can update their own currency, language and name'
);

select results_eq(
  $$ select currency::text, locale from public.profiles $$,
  $$ values ('GBP', 'de') $$,
  'the update is saved'
);

select is_empty(
  $$ update public.profiles set currency = 'JPY'
     where id = '22222222-2222-4222-8222-222222222222' returning id $$,
  'a user cannot update another user''s profile'
);

select throws_ok(
  $$ update public.profiles set currency = 'eur' $$,
  '23514', null,
  'currency must be a three-letter upper-case ISO 4217 code'
);

select throws_ok(
  $$ update public.profiles set locale = 'fr' $$,
  '23514', null,
  'locale must be en, de or hr'
);

select throws_ok(
  $$ update public.profiles set id = '22222222-2222-4222-8222-222222222222' $$,
  '42501', null,
  'a user cannot change the id of their profile'
);

select throws_ok(
  $$ insert into public.profiles (id) values (gen_random_uuid()) $$,
  '42501', null,
  'a user cannot insert profiles'
);

select throws_ok(
  $$ delete from public.profiles $$,
  '42501', null,
  'a user cannot delete profiles'
);

reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select throws_ok(
  $$ select * from public.profiles $$,
  '42501', null,
  'visitors who are not signed in cannot read profiles'
);

reset role;

update public.profiles set updated_at = '2000-01-01'
where id = '11111111-1111-4111-8111-111111111111';

select is(
  (select updated_at from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  now(),
  'updated_at is always set to the time of the change'
);

delete from auth.users where id = '22222222-2222-4222-8222-222222222222';

select is_empty(
  $$ select 1 from public.profiles where id = '22222222-2222-4222-8222-222222222222' $$,
  'deleting a user deletes their profile'
);

select function_privs_are(
  'public', 'handle_new_user', array[]::text[], 'authenticated', array[]::text[],
  'the sign-up function cannot be called directly'
);

select * from finish();
rollback;