-- Public directory handles are separate from Firebase UIDs, private invite codes and student IDs.
create table mrlee_social.handle (
 id uuid primary key default gen_random_uuid(), account text unique not null
);
create table mrlee_social.waiting (
 sender uuid references mrlee_social.member on delete cascade,
 recipient uuid references mrlee_social.handle on delete cascade,
 pending boolean not null default true, primary key(sender,recipient)
);
alter table mrlee_social.handle enable row level security;
alter table mrlee_social.waiting enable row level security;
revoke all on mrlee_social.handle,mrlee_social.waiting from public,anon,authenticated;
create index waiting_recipient on mrlee_social.waiting(recipient) where pending;
create view mrlee_social.roster with (security_invoker=true) as
 with recent as (
  select firebase_uid,full_name,email from public.mrlee_students
   where firebase_uid is not null and status='Đang học'
   and firebase_synced_at >= (select max(firebase_synced_at) from public.mrlee_students)-interval '24 hours'
 )
 select coalesce(m.account,r.firebase_uid) as account,m.id as person,
  coalesce(m.nickname,case when length(trim(r.full_name)) between 2 and 100
   and trim(r.full_name) ~ '^[[:alpha:] ._-]+$'
   and lower(trim(r.full_name))<>lower(split_part(coalesce(r.email,''),'@',1))
   then case when position(' ' in trim(r.full_name))>0
    then left(trim(r.full_name),1)||'. '||regexp_replace(trim(r.full_name),'^.*[[:space:]]','')
    else trim(r.full_name) end end) as label
 from recent r full join mrlee_social.member m on m.account=r.firebase_uid
 where m.suspended is not true;
revoke all on mrlee_social.roster from public,anon,authenticated;

create function mrlee_social.claim_requests() returns trigger
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare handle_id uuid;
begin
 insert into handle(account) values(new.account) on conflict(account) do nothing;
 select id into handle_id from handle where account=new.account for update;
 insert into link(sender,recipient)
 select w.sender,new.id from waiting w join member m on m.id=w.sender
 where w.recipient=handle_id and w.pending and not m.suspended and w.sender<>new.id
 on conflict do nothing;
 update waiting set pending=false where recipient=handle_id and pending;
 return new;
end $$;
create trigger claim_requests after insert on mrlee_social.member
 for each row execute function mrlee_social.claim_requests();

create function public.mrlee_directory_v1(actor_uid text,p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare
 action text:=p->>'op'; me uuid; handle_id uuid; other uuid;
 result jsonb; people jsonb; target_account text;
begin
 if action in ('connect','cancelRequest') then
  select id into me from member where account=actor_uid and not suspended for update;
  if me is null then return '{"error":"invite"}';end if;
  select h.id,h.account into handle_id,target_account from handle h
   where h.id=(p->>'handle')::uuid and h.account<>actor_uid for update;
  if not found then return '{"error":"invite"}';end if;
  select person into other from roster where account=target_account;
  if not found or exists(select from ban where (actor,target) in ((me,other),(other,me))) then
   return '{"error":"invite"}';
  end if;
  if other is not null then
   if action='cancelRequest' then
    if not exists(select from link where sender=me and recipient=other and not accepted for update) then
     return '{"error":"invite"}';
    end if;
    p:=jsonb_build_object('op','remove','target',other,'active',p->>'active');
   else
    p:=jsonb_build_object('op','request','invite',(select invite from member where id=other),'active',p->>'active');
   end if;
  end if;
 end if;
 result:=public.mrlee_feed_v3(actor_uid,p);
 if result ? 'error' or action='erase' then return result;end if;
 if action in ('connect','cancelRequest') and other is null then
  insert into waiting(sender,recipient,pending) values(me,handle_id,action='connect')
   on conflict(sender,recipient) do update set pending=excluded.pending;
 end if;
 if p->>'tab' is distinct from 'friends' and action not in ('connect','cancelRequest') then return result;end if;
 me:=(result->>'id')::uuid;
 insert into handle(account) select account from roster r where not exists
  (select from handle h where h.account=r.account) order by account on conflict do nothing;
 select coalesce(jsonb_agg(jsonb_build_object(
    'handle',h.id,'name',coalesce(r.label,'Học viên '||upper(left(h.id::text,6))),
    'person',r.person,'state',case when l.accepted then 'friend' when l.recipient=me then 'received'
    when l.sender=me or w.pending then 'sent' else 'available' end)
    order by (l.recipient=me and not l.accepted) desc nulls last,r.label,h.id),'[]')
 into people from roster r join handle h on h.account=r.account
 left join link l on (l.sender,l.recipient) in ((me,r.person),(r.person,me))
 left join waiting w on w.sender=me and w.recipient=h.id
 where r.account<>actor_uid and not exists(select from ban where (actor,target) in ((me,r.person),(r.person,me)));
 return result||jsonb_build_object('directory',people);
end $$;
revoke all on function public.mrlee_directory_v1(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_directory_v1(text,jsonb) to service_role;
