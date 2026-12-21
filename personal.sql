create table private.owner_config(singleton bool primary key default true check(singleton), verifier text not null);
create table private.progress_versions (
 area text not null, rev integer not null, payload jsonb not null,
 saved_at timestamptz not null default now(),primary key(area,rev));
alter table private.owner_config enable row level security;
alter table private.progress_versions enable row level security;
revoke all on private.owner_config,private.progress_versions from public,anon,authenticated;
create function public.personal_progress(proof text,area_name text,expected integer default null,document jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v integer; d jsonb; bucket_id text:='personal-'||to_char(now() at time zone 'Asia/Riyadh','YYYY-MM');
begin
 if proof is null or not exists(select 1 from private.owner_config where verifier=encode(sha256(convert_to(proof,'UTF8')),'hex')) then return jsonb_build_object('denied',true); end if;
 if area_name='tutor' then
  insert into private.usage_log values(bucket_id,1) on conflict(bucket) do update set calls=private.usage_log.calls+1 where private.usage_log.calls<300;
  return jsonb_build_object('allowed',found);
 end if;
 if area_name not in ('study','sheets') then raise exception 'Unknown area'; end if;
 perform pg_advisory_xact_lock(293351,case when area_name='study' then 1 else 2 end);
 select rev,payload into v,d from private.progress_versions where area=area_name order by rev desc limit 1;
 v:=coalesce(v,0);
 if document is null then return jsonb_build_object('rev',v,'payload',d); end if;
 if expected is distinct from v then return jsonb_build_object('conflict',true,'rev',v); end if;
 if jsonb_typeof(document)<>'object' or octet_length(document::text)>3500000 then raise exception 'Invalid save'; end if;
 insert into private.progress_versions(area,rev,payload) values(area_name,v+1,document);
 delete from private.progress_versions where area=area_name and rev<=v-19;
 return jsonb_build_object('rev',v+1);
end $$;
revoke all on function public.personal_progress(text,text,integer,jsonb) from public;
grant execute on function public.personal_progress(text,text,integer,jsonb) to anon;
