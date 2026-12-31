create table mrlee_social.discussion (
 id uuid primary key, post uuid not null references mrlee_social.entry on delete cascade,
 author uuid not null references mrlee_social.member on delete cascade,
 body text not null check(length(body) between 1 and 600),
 sent timestamptz not null default clock_timestamp()
);
create index discussion_page on mrlee_social.discussion(post,sent desc,id desc);
alter table mrlee_social.discussion enable row level security;
revoke all on mrlee_social.discussion from public,anon,authenticated;
-- Previously recorded likes have no reliable date. Only notify about new ones.
alter table mrlee_social.reaction add column reacted timestamptz;
alter table mrlee_social.reaction alter column reacted set default clock_timestamp();
alter table mrlee_social.member add column alerts_seen timestamptz;
create function public.mrlee_feed_v3(actor_uid text,p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare
 response jsonb; me uuid; focus_id uuid:=(p->>'focus')::uuid; author_id uuid;
 action text:=p->>'op'; message text:=btrim(p->>'body'); stamp timestamptz;
 viewed timestamptz; events jsonb; total int; replies jsonb; detail jsonb;
begin
 if (action in ('comment','removeComment') and focus_id is null)
  or (focus_id is not null and p ? 'room') then return '{"error":"discussion"}';end if;
 response:=public.mrlee_feed_v2(actor_uid,p);
 if response->>'joined' is distinct from 'true' then return response;end if;
 me:=(response->>'id')::uuid;
 if focus_id is not null then
  select e.author,jsonb_build_object('id',e.id,'author',e.author,'name',m.nickname,'body',e.body,'sent',e.sent,
    'audience',case when e.published then 'public' else 'friends' end,
    'likes',(select count(*) from reaction where item=e.id),'liked',exists(select from reaction where item=e.id and actor=me))
   into author_id,detail from entry e join member m on m.id=e.author
   where e.id=focus_id and e.peer is null and not m.suspended
    and (e.author=me or e.published or exists(select from link where accepted and (sender,recipient) in ((e.author,me),(me,e.author))))
    and not exists(select from ban where (actor,target) in ((me,e.author),(e.author,me))) for share of e;
  if not found then return response||'{"entries":[],"replies":[]}'::jsonb;end if;
  if action='comment' then
   if message is null or length(message) not between 1 and 600 or message ~* '(https?://|www[.]|[[:alnum:]]+@[[:alnum:]]+[.]|([0-9][ .-]*){9})' then return '{"error":"content"}';end if;
   insert into discussion(id,post,author,body) values((p->>'reply')::uuid,focus_id,me,message) on conflict do nothing;
  elsif action='removeComment' then
   delete from discussion where id=(p->>'reply')::uuid and post=focus_id and me in (author,author_id);
  end if;
  select coalesce(jsonb_agg(to_jsonb(t) order by t.sent desc,t.id desc),'[]') into replies from (
   select d.id,d.author,m.nickname as name,d.body,d.sent from discussion d join member m on m.id=d.author
   where d.post=focus_id and not m.suspended
    and not exists(select from ban where (actor,target) in ((me,d.author),(d.author,me)))
    and (p->>'until' is null or (d.sent,d.id)<((p->>'until')::timestamptz,(p->>'lastReply')::uuid))
   order by d.sent desc,d.id desc limit 31
  ) t;
  response:=response||jsonb_build_object('entries',jsonb_build_array(detail),'replies',replies);
 end if;
 select alerts_seen into viewed from member where id=me;
 stamp:=clock_timestamp();
 select count(*) filter(where t.sent>coalesce(viewed,'-infinity')),case when p->>'tab'='alerts'
  then coalesce(jsonb_agg(to_jsonb(t) order by t.sent desc),'[]') end
 into total,events from (
  select a.kind,a.sent,a.post,m.nickname as name,left(e.body,70) as excerpt
  from entry e join lateral (
    select 'like' as kind,r.reacted as sent,r.item as post,r.actor as who from reaction r where r.item=e.id and r.reacted is not null
    union all
    select 'comment',d.sent,d.post,d.author from discussion d where d.post=e.id
  ) a on true join member m on m.id=a.who
  where e.author=me and e.peer is null and a.who<>me and not m.suspended and a.sent<=stamp
   and not exists(select from ban where (actor,target) in ((me,a.who),(a.who,me)))
  order by a.sent desc limit 50
 ) t;
 if p->>'tab'='alerts' and p->>'active'='yes' and action='read' then
  if total>0 then update member set alerts_seen=stamp where id=me;end if;
  total:=0;
 end if;
 return response||jsonb_build_object('alertCount',total,'alerts',events);
end $$;
revoke all on function public.mrlee_feed_v3(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_feed_v3(text,jsonb) to service_role;
