-- No backfill to public. Direct messages cannot become feed entries.
alter table mrlee_social.entry add column published boolean not null default false,
 add constraint feed_posts_only check(not published or peer is null);
create index feed_recent on mrlee_social.entry(sent desc,id desc) where peer is null;
create function public.mrlee_feed_v2(actor_uid text,p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare
 action text:=p->>'op'; audience text:=coalesce(p->>'audience','friends');
 mid uuid:=(p->>'item')::uuid; me uuid; answer jsonb; stream jsonb;
 existing boolean:=false; friends uuid[];
begin
 if (p ? 'audience' and (action not in ('post','audience') or audience not in ('friends','public')))
    or (action='audience' and not (p ? 'audience'))
    or (action in ('post','audience') and p ? 'room') then
  return '{"error":"audience"}';
 end if;
 if action='post' then
  -- Serialize retries by author. Replaying a previous request cannot republish a post.
  perform 1 from member where account=actor_uid for update;
  existing:=exists(select from entry where id=mid);
 end if;
 answer:=public.mrlee_inbox_v1(actor_uid,p);
 if answer->>'joined' is distinct from 'true' or answer->>'room' is not null then return answer;end if;
 me:=(answer->>'id')::uuid;
 if action='audience' or (action='post' and not existing and audience='public') then
  update entry set published=(audience='public') where id=mid and author=me and peer is null;
  if not found then return '{"error":"audience"}';end if;
 end if;
 if action in ('like','report') then
  -- The underlying inbox already handles friends and messages.
  if action='like' then
   insert into reaction(actor,item)
    select me,e.id from entry e join member m on m.id=e.author
    where e.id=mid and e.published and not m.suspended
     and not exists(select from ban where (actor,target) in ((me,e.author),(e.author,me)))
    on conflict do nothing;
  else
   insert into flag(reporter,target,item,evidence)
    select me,e.author,e.id,e.body from entry e join member m on m.id=e.author
    where e.id=mid and e.published and e.author<>me and not m.suspended
     and not exists(select from ban where (actor,target) in ((me,e.author),(e.author,me)))
    on conflict do nothing;
  end if;
 end if;
 friends:=array(select (c->>'id')::uuid from jsonb_array_elements(answer->'contacts') c where c->>'status'='friend');
 select coalesce(jsonb_agg(jsonb_build_object(
   'id',e.id,'author',e.author,'name',e.nickname,'body',e.body,'sent',e.sent,
   'audience',case when e.published then 'public' else 'friends' end,
   'likes',(select count(*) from reaction where item=e.id),
   'liked',exists(select from reaction where item=e.id and actor=me)
  ) order by e.sent desc,e.id desc),'[]') into stream from (
  select a.*,m.nickname from entry a join member m on m.id=a.author
  where a.peer is null and not m.suspended and (a.author=me or a.author=any(friends) or a.published)
   and not exists(select from ban where (actor,target) in ((me,a.author),(a.author,me)))
   and (p->>'before' is null or (a.sent,a.id)<((p->>'before')::timestamptz,(p->>'cursor')::uuid))
  order by a.sent desc,a.id desc limit 25
 ) e;
 return answer||jsonb_build_object('entries',stream);
end $$;
revoke all on function public.mrlee_feed_v2(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_feed_v2(text,jsonb) to service_role;
