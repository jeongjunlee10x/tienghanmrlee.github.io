-- Opt-in only. Worker credentials and signing material are held in Vault.
create table mrlee_social.device (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references mrlee_social.member on delete cascade,
 endpoint text unique not null check(length(endpoint) between 25 and 2048),
 keys jsonb not null, messages boolean not null default false,
 reminders int not null default 0 check(reminders in(0,3,5)),
 zone text not null, enabled boolean not null default true,
 updated timestamptz not null default now(), tested timestamptz
);
create index device_owner on mrlee_social.device(owner_id);
create table mrlee_social.delivery (
 id bigint generated always as identity primary key,
 device_id uuid not null references mrlee_social.device on delete cascade,
 event_key text not null, kind text not null check(kind in('chat','study')),
 message_id uuid references mrlee_social.entry on delete cascade,
 due timestamptz not null, attempts int not null default 0,
 state text not null default 'ready', created timestamptz not null default now(),
 unique(device_id,event_key)
);
create index pending_delivery on mrlee_social.delivery(due) where state='ready';
alter table mrlee_social.device enable row level security;
alter table mrlee_social.delivery enable row level security;
revoke all on mrlee_social.device,mrlee_social.delivery from public,anon,authenticated;
create function mrlee_social.notify_message() returns trigger language plpgsql security definer
 set search_path=pg_catalog,mrlee_social as $$
begin
 if new.peer is not null then
  insert into delivery(device_id,event_key,kind,message_id,due)
   select id,'chat:'||new.id,'chat',new.id,now()+interval '8 seconds'
   from device where owner_id=new.peer and enabled and messages on conflict do nothing;
 end if;
 return new;
end $$;
create trigger queue_chat after insert on mrlee_social.entry for each row execute function mrlee_social.notify_message();
create function public.mrlee_device_v1(actor_uid text,p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare u uuid; d device; action text:=p->>'op'; ep text:=p->>'endpoint';
begin
 select id into u from member where account=actor_uid and not suspended for update;
 if u is null then raise exception 'denied'; end if;
 if action='subscribe' then
  if not exists(select from pg_timezone_names where name=p->>'zone') then raise exception 'timezone'; end if;
  if (select count(*) from device where owner_id=u and enabled and endpoint<>ep)>=5 then raise exception 'limit'; end if;
  insert into device(owner_id,endpoint,keys,messages,reminders,zone)
   values(u,ep,p->'keys',(p->>'messages')::boolean,(p->>'reminders')::int,p->>'zone')
   on conflict(endpoint) do update set enabled=true,updated=now(),zone=excluded.zone,
    messages=excluded.messages,reminders=excluded.reminders
    where device.owner_id=u and device.keys=excluded.keys returning * into d;
 elsif action='off' then
  update device set enabled=false,messages=false,reminders=0,updated=now()
   where owner_id=u and endpoint=ep returning * into d;
 elsif action='test' then
  update device set tested=now() where owner_id=u and endpoint=ep and enabled
    and (tested is null or tested<now()-interval '1 minute') returning * into d;
  if d.id is null then raise exception 'limit';end if;
  return jsonb_build_object('endpoint',d.endpoint,'keys',d.keys);
 else
  select * into d from device where owner_id=u and endpoint=ep;
 end if;
 return jsonb_build_object('enabled',coalesce(d.enabled,false),'messages',d.messages,'reminders',d.reminders);
end $$;
revoke all on function public.mrlee_device_v1(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_device_v1(text,jsonb) to service_role;

create function public.mrlee_push_batch_v1() returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare jobs jsonb;
begin
 insert into delivery(device_id,event_key,kind,due)
 select d.id,'study:'||local_day::text||':'||slot::text,'study',now()
 from device d join member m on m.id=d.owner_id
 cross join lateral (select (now() at time zone d.zone)::date local_day,(now() at time zone d.zone)::time local_time) t
 cross join (values(time '06:30',3),(time '11:30',3),(time '15:00',5),(time '19:30',3),(time '21:30',5)) as schedule(slot,minimum)
 where d.enabled and not m.suspended and d.reminders>=minimum and local_time>=slot and local_time<slot+interval '5 minutes'
 and not exists(select from mrquest.log l where l.uid=m.account and l.category='lesson' and (l.ts at time zone d.zone)::date=local_day)
 on conflict do nothing;
 with picked as (
  select q.id from delivery q join device d on d.id=q.device_id join member m on m.id=d.owner_id
  left join entry e on e.id=q.message_id
  where q.state='ready' and q.attempts<3 and q.due<=now() and q.created>=now()-interval '10 minutes'
   and d.enabled and not m.suspended and q.created>=d.updated
   and (now() at time zone d.zone)::time between time '06:00' and time '21:59:59'
   and ((q.kind='study' and d.reminders>0 and not exists(select from mrquest.log l where l.uid=m.account and l.category='lesson' and (l.ts at time zone d.zone)::date=(now() at time zone d.zone)::date))
    or (q.kind='chat' and d.messages and e.peer=m.id and e.opened is null
     and exists(select from link where accepted and (sender,recipient) in ((e.author,m.id),(m.id,e.author)))
     and exists(select from member where id=e.author and not suspended)))
  order by q.due limit 20 for update of q skip locked
 ), claimed as (
  update delivery set attempts=attempts+1,due=now()+interval '2 minutes'
   where id in(select id from picked) returning *
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'endpoint',d.endpoint,'keys',d.keys,'kind',c.kind,'peer',e.author)),'[]')
 into jobs from claimed c join device d on d.id=c.device_id left join entry e on e.id=c.message_id;
 return jobs;
end $$;
revoke all on function public.mrlee_push_batch_v1() from public,anon,authenticated;
grant execute on function public.mrlee_push_batch_v1() to service_role;
create function public.mrlee_push_result_v1(job bigint,code int) returns void
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
begin
 update delivery set state=case when code between 200 and 299 then 'accepted'
  when code in(404,410) then 'expired' when attempts>=3 then 'failed' else 'ready' end
  where id=job and state='ready';
 if code in(404,410) then update device set enabled=false where id=(select device_id from delivery where id=job);end if;
end $$;
revoke all on function public.mrlee_push_result_v1(bigint,int) from public,anon,authenticated;
grant execute on function public.mrlee_push_result_v1(bigint,int) to service_role;
