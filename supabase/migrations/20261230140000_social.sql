create schema mrlee_social;
revoke all on schema mrlee_social from public, anon, authenticated;
create table mrlee_social.member (
 id uuid primary key default gen_random_uuid(), account text unique not null,
 nickname text not null check(length(nickname) between 2 and 32),
 invite uuid unique not null default gen_random_uuid(),
 visible boolean not null default false, seen timestamptz,
 suspended boolean not null default false, window_at timestamptz default now(), hits int default 0
);
create table mrlee_social.link (
 sender uuid references mrlee_social.member on delete cascade,
 recipient uuid references mrlee_social.member on delete cascade,
 accepted boolean default false, created timestamptz default now(), check(sender<>recipient),
 primary key(sender,recipient)
);
create unique index one_pair on mrlee_social.link(least(sender,recipient),greatest(sender,recipient));
create table mrlee_social.ban (
 actor uuid references mrlee_social.member on delete cascade,
 target uuid references mrlee_social.member on delete cascade, primary key(actor,target)
);
create table mrlee_social.entry (
 id uuid primary key, author uuid not null references mrlee_social.member on delete cascade,
 peer uuid references mrlee_social.member on delete cascade,
 body text not null check(length(body) between 1 and 1500), sent timestamptz not null default clock_timestamp()
);
create index by_author on mrlee_social.entry(author,peer,sent desc);
create index by_peer on mrlee_social.entry(peer,sent desc);
create table mrlee_social.reaction (
 actor uuid references mrlee_social.member on delete cascade,
 item uuid references mrlee_social.entry on delete cascade, primary key(actor,item)
);
create table mrlee_social.flag (
 reporter uuid, target uuid, item uuid, evidence text, created timestamptz default now(),
 primary key(reporter,item)
);
alter table mrlee_social.member enable row level security;
alter table mrlee_social.link enable row level security;
alter table mrlee_social.ban enable row level security;
alter table mrlee_social.entry enable row level security;
alter table mrlee_social.flag enable row level security;
alter table mrlee_social.reaction enable row level security;
revoke all on all tables in schema mrlee_social from public,anon,authenticated;

create function public.mrlee_social_v1(actor_uid text, p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare
 op text:=p->>'op'; content text:=btrim(p->>'body'); me member%rowtype;
 other uuid; mid uuid; friends uuid[]; stream jsonb; contacts jsonb; room uuid; n int;
begin
 if actor_uid is null or length(actor_uid) not between 8 and 128 or op is null then raise exception 'denied'; end if;
 if op='join' then
  insert into member(account,nickname) values(actor_uid,content) on conflict(account) do nothing;
 end if;
 select * into me from member where account=actor_uid for update;
 if not found then return '{"joined":false}'::jsonb; end if;
 if me.suspended then raise exception 'denied'; end if;
 if op='erase' then
  delete from member where id=me.id;
  return '{"joined":false}'::jsonb;
 end if;
 if op not in ('read','join') then
  update member set hits=case when window_at<now()-interval '1 minute' then 1 else hits+1 end,
   window_at=case when window_at<now()-interval '1 minute' then now() else window_at end
   where id=me.id returning hits into n;
  if n>30 then return '{"error":"limit"}'::jsonb; end if;
 end if;
 other:=(p->>'target')::uuid; mid:=(p->>'item')::uuid;room:=(p->>'room')::uuid;
 if op='request' then
  select id into other from member where invite=(p->>'invite')::uuid and not suspended;
  if other is null or other=me.id or exists(select 1 from ban where (actor,target) in ((me.id,other),(other,me.id))) then return '{"error":"invite"}'::jsonb; end if;
  insert into link(sender,recipient) values(me.id,other) on conflict do nothing;
 elsif op='accept' then
  update link set accepted=true where sender=other and recipient=me.id;
  if not found then raise exception 'denied'; end if;
 elsif op in ('remove','block') then
  if op='block' then
   if not exists(select 1 from link where (sender,recipient) in ((me.id,other),(other,me.id))) then raise exception 'denied'; end if;
   insert into ban values(me.id,other) on conflict do nothing;
  end if;
  delete from link where (sender,recipient) in ((me.id,other),(other,me.id));
 elsif op='unblock' then delete from ban where actor=me.id and target=other;
 elsif op='rotate' then update member set invite=gen_random_uuid() where id=me.id;
 elsif op='privacy' then update member set visible=(p->'visible'='true'::jsonb),seen=null where id=me.id;
 elsif op='rename' then update member set nickname=content where id=me.id;
 end if;
 update member set seen=case when visible then now() end where id=me.id and
  (seen is null and visible or seen<now()-interval '35 seconds') and coalesce(p->>'active','')='yes';
 select * into me from member where id=me.id;
 select coalesce(array_agg(m.id),'{}') into friends from link l join member m
 on m.id=case when l.sender=me.id then l.recipient else l.sender end
 where me.id in (l.sender,l.recipient) and l.accepted and not m.suspended
 and not exists(select 1 from ban where (actor,target) in ((me.id,m.id),(m.id,me.id)));
 if op in ('send','post') then
  if op='send' and (room is null or not(room=any(friends))) then raise exception 'denied'; end if;
  if content is null or content='' or content ~* '(https?://|www[.]|[[:alnum:]]+@[[:alnum:]]+[.]|([0-9][ .-]*){9})' then return '{"error":"content"}'::jsonb; end if;
  insert into entry(id,author,peer,body) values(mid,me.id,case when op='send' then room end,content) on conflict do nothing;
 elsif op='delete' then delete from entry where id=mid and author=me.id;
 elsif op='report' then
  insert into flag(reporter,target,item,evidence) select me.id,e.author,e.id,e.body from entry e
  where e.id=mid and e.author=any(friends) and (e.peer is null or e.peer=me.id) on conflict do nothing;
 elsif op='like' then
  insert into reaction select me.id,id from entry where id=mid and peer is null and (author=me.id or author=any(friends)) on conflict do nothing;
 elsif op='unlike' then delete from reaction where actor=me.id and item=mid;
 end if;
 if room is not null and not(room=any(friends)) then room:=null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'name',m.nickname,'status',q.state,
  'online',case when q.state='friend' and m.visible then coalesce(m.seen>now()-interval '100 seconds',false) end) order by m.nickname),'[]') into contacts
 from (select case when sender=me.id then recipient else sender end id,
  case when accepted then 'friend' when sender=me.id then 'sent' else 'received' end state
  from link where me.id in (sender,recipient) union all select target,'blocked' from ban where actor=me.id) q join member m on m.id=q.id
 where not m.suspended and (q.state<>'friend' or m.id=any(friends));
 select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'author',e.author,'name',m.nickname,'body',e.body,'sent',e.sent,
 'likes',(select count(*) from reaction where item=e.id),'liked',exists(select 1 from reaction where item=e.id and actor=me.id))
 order by e.sent desc,e.id desc),'[]') into stream from
 (select * from entry where
 ((room is null and peer is null and (author=me.id or author=any(friends))) or
 (room is not null and ((author=me.id and peer=room) or (author=room and peer=me.id))))
 and (p->>'before' is null or (sent,id)<((p->>'before')::timestamptz,(p->>'cursor')::uuid))
 order by sent desc,id desc limit 25) e join member m on m.id=e.author;
 return jsonb_build_object('joined',true,'id',me.id,'name',me.nickname,'invite',me.invite,'visible',me.visible,'room',room,'contacts',contacts,'entries',stream);
end $$;
revoke all on function public.mrlee_social_v1(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_social_v1(text,jsonb) to service_role;
