create table mrlee_social.session_pair (
 id uuid primary key default gen_random_uuid(),
 host uuid not null references mrlee_social.member on delete cascade,
 guest uuid not null references mrlee_social.member on delete cascade,
 kind text not null check(kind in ('audio','video','quiz')),
 offer text, answer text, started timestamptz, created timestamptz default now(),
 expires timestamptz not null default now()+interval '60 seconds',
 host_choices int[] default '{}', guest_choices int[] default '{}',
 check (host<>guest)
);
alter table mrlee_social.session_pair enable row level security;
revoke all on mrlee_social.session_pair from public,anon,authenticated;
create index session_expiry on mrlee_social.session_pair(expires);
create function public.mrlee_pair_v1(actor_uid text,p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare
 uid uuid; peer uuid:=(p->>'target')::uuid; op text:=p->>'op'; k text:=p->>'kind';
 s session_pair%rowtype; ishost boolean; pos int; score1 int; score2 int;
 questions jsonb:='[["약국","Nhà thuốc","Thư viện","Bưu điện"],["친구","Gia đình","Bạn bè","Giáo viên"],["지하철","Xe buýt","Xe đạp","Tàu điện ngầm"],["내일","Hôm qua","Ngày mai","Hôm nay"],["감사합니다","Cảm ơn","Xin lỗi","Tạm biệt"]]'::jsonb;
 keys int[]:=array[1,2,3,2,1]; result jsonb; choice int;
begin
 select id into uid from member where account=actor_uid and not suspended;
 if not found then raise exception 'denied'; end if;
 if op='start' then
  perform 1 from member where id in (uid,peer) order by id for update;
  if not exists(select 1 from link where (sender,recipient) in ((uid,peer),(peer,uid)) and accepted)
   or not exists(select 1 from member where id=peer and not suspended) or
   exists(select 1 from ban where (actor,target) in ((uid,peer),(peer,uid))) then raise exception 'denied'; end if;
  delete from session_pair where expires<now()-interval '10 minutes';
  if exists(select 1 from session_pair where (host in (uid,peer) or guest in (uid,peer)) and expires>now()) then return '{"error":"busy"}'; end if;
  if (select count(*) from session_pair where host=uid and created>now()-interval '5 minutes')>=6 then return '{"error":"limit"}'; end if;
  if k in ('audio','video') and coalesce(length(p->>'sdp'),0) not between 10 and 24000 then raise exception 'bad offer';end if;
  insert into session_pair(host,guest,kind,offer) values(uid,peer,k,case when k<>'quiz' then p->>'sdp' end) returning * into s;
 else
  select pair.* into s from session_pair pair where uid in (host,guest) and expires>now()
   and (op='check' or id=(p->>'sid')::uuid) order by created desc limit 1 for update;
  if not found then return '{}';end if;
  if not exists(select 1 from link where (sender,recipient) in ((s.host,s.guest),(s.guest,s.host)) and accepted)
   or exists(select 1 from member where id in (s.host,s.guest) and suspended)
   or exists(select 1 from ban where (actor,target) in ((s.host,s.guest),(s.guest,s.host))) or op='end' then
   update session_pair set expires=now(),offer=null,answer=null where id=s.id;
   return '{}';
  end if;
  if op='pickUp' then
   if s.guest<>uid or s.started is not null then raise exception 'denied';end if;
   if s.kind<>'quiz' and coalesce(length(p->>'sdp'),0) not between 10 and 24000 then raise exception 'bad answer';end if;
   update session_pair set started=now(),expires=now()+case when kind='quiz' then interval '2 minutes' else interval '1 hour' end,
    answer=case when kind<>'quiz' then p->>'sdp' end,offer=null where id=s.id returning * into s;
  end if;
 end if;
 ishost:=uid=s.host;
 pos:=cardinality(case when ishost then s.host_choices else s.guest_choices end);
 if op='choose' then
  choice:=(p->>'choice')::int;
  if s.kind<>'quiz' or s.started is null or choice is null or choice not between 1 and 3
   or pos>=5 or (p->>'position')::int is distinct from pos then raise exception 'denied';end if;
  update session_pair set host_choices=case when ishost then array_append(host_choices,choice) else host_choices end,
   guest_choices=case when not ishost then array_append(guest_choices,choice) else guest_choices end where id=s.id returning * into s;
  pos:=pos+1;
 end if;
 result:=jsonb_build_object('id',s.id,'host',ishost,'kind',s.kind,'peer',case when ishost then s.guest else s.host end,
 'live',s.started is not null,'expires',s.expires,'sdp',case when ishost then s.answer else s.offer end);
 if s.kind='quiz' and s.started is not null then
  result:=result||jsonb_build_object('position',pos,'question',questions->pos,'other',cardinality(case when ishost then s.guest_choices else s.host_choices end));
  if cardinality(s.host_choices)=5 and cardinality(s.guest_choices)=5 then
   select count(*) filter(where s.host_choices[i]=keys[i]),count(*) filter(where s.guest_choices[i]=keys[i]) into score1,score2 from generate_series(1,5)i;
   result:=result||jsonb_build_object('mine',case when ishost then score1 else score2 end,'theirs',case when ishost then score2 else score1 end);
  end if;
 end if;
 return result;
end $$;
revoke all on function public.mrlee_pair_v1(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_pair_v1(text,jsonb) to service_role;
create function mrlee_social.close_pair() returns trigger language plpgsql set search_path=pg_catalog,mrlee_social as $$
begin
 update session_pair set expires=now(),offer=null,answer=null where (host,guest) in ((old.sender,old.recipient),(old.recipient,old.sender)) and expires>now();
 return old;
end $$;
create trigger close_link after delete on mrlee_social.link for each row execute function mrlee_social.close_pair();
