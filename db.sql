create table public.study (user_id uuid primary key references auth.users on delete cascade, payload jsonb not null check (octet_length(payload::text)<5000000), revision integer not null default 1);
alter table public.study enable row level security;
revoke all on public.study from anon,authenticated;
grant select,insert,update on public.study to authenticated;
create policy own on public.study for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create schema if not exists private;
create table private.usage_log (bucket text primary key, calls integer not null);
alter table private.usage_log enable row level security;
create function public.take_turn() returns boolean language plpgsql security definer set search_path='' as $$
declare m text:=to_char(now() at time zone 'Asia/Riyadh','YYYY-MM'); uid text:=auth.uid()::text;
begin
 if uid is null then return false; end if;
 insert into private.usage_log values (m||uid,1) on conflict(bucket) do update set calls=private.usage_log.calls+1 where private.usage_log.calls<300;
 if not found then return false; end if;
 insert into private.usage_log values (m,1) on conflict(bucket) do update set calls=private.usage_log.calls+1 where private.usage_log.calls<600;
 return found;
end $$;
revoke all on function public.take_turn() from public,anon;
grant execute on function public.take_turn() to authenticated;
