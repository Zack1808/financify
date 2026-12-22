create table public.heartbeat (
  id smallint primary key default 1 check (id = 1),
  pinged_at timestamptz not null default now(),
  ping_count bigint not null default 0
);

comment on table public.heartbeat is 'Single row touched by keep_alive() so the free project never pauses.';

alter table public.heartbeat enable row level security;
revoke all on public.heartbeat from anon, authenticated;

create function public.keep_alive()
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  insert into public.heartbeat (id, pinged_at, ping_count)
  values (1, now(), 1)
  on conflict (id) do update
    set pinged_at = excluded.pinged_at,
        ping_count = public.heartbeat.ping_count + 1
  returning pinged_at;
$$;

comment on function public.keep_alive() is 'Records a ping. Called daily by the supabase-keep-alive workflow.';

revoke execute on function public.keep_alive() from public, authenticated;
grant execute on function public.keep_alive() to anon;