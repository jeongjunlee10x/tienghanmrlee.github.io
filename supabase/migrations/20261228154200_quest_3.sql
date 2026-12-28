create or replace function public.mrquest_v1(u text, displayname text, action text, p jsonb) returns jsonb language plpgsql set search_path='' as $$
declare
day0 date:=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
wk date:=day0-(extract(isodow from day0)::int-1);
m mrquest.members; r record;v record; affected int; oldpts int; startat timestamptz; res jsonb;personal jsonb; board jsonb;
id0 text:=p->>'id'; typ text:=split_part(id0,':',1); target text:=p->>'uid'; reason text:=left(trim(p->>'reason'),250); adm boolean:=false; viewweek date:=wk;
begin
if action like 'admin%' then
 select exists(select from public.mrlee_admins where user_id::text=u) into adm;
 if not adm then raise exception 'forbidden';end if;
 viewweek:=coalesce((p->>'week')::date,wk);
 if action<>'admin' then insert into mrquest.audit(actor,action) values(u,p||jsonb_build_object('action',action));end if;
 if action='adminTask' then
 if (length(trim(p->>'title')) between 2 and 90 and (p->>'kind') in ('all','work','interview','hangul','read','test') and (p->>'goal')::int between 1 and 100 and (p->>'reward')::int between 0 and 5 and (p->>'level')::int between -1 and 6 and (p->>'penalty')::int in(0,2,3) and (p->>'from')::date>=day0 and (p->>'until')::date between (p->>'from')::date and (p->>'from')::date+7-extract(isodow from (p->>'from')::date)::int and ((p->>'penalty')::int=0 or (exists(select from mrquest.members where uid=target) and (p->>'level')::int=-1))) is not true then raise exception 'invalid task';end if;
 if id0 is not null then delete from mrquest.tasks where id=id0::bigint and fromday>day0; if not found then raise exception 'locked';end if;end if;
 insert into mrquest.tasks(title,kind,goal,reward,fromday,until,level,recipient,penalty,author) values(trim(p->>'title'),p->>'kind',(p->>'goal')::int,(p->>'reward')::int,(p->>'from')::date,(p->>'until')::date,(p->>'level')::int,nullif(target,''),(p->>'penalty')::int,u);
 elsif action='adminReview' then
 if not exists(select from mrquest.ranks where uid=target and w=viewweek and eligible and w+7<=day0) or coalesce(p->>'state','') not in ('approved','rejected','awarded','pending') then raise exception 'ineligible';end if;
 insert into mrquest.reviews values(target,viewweek,p->>'state',reason,u,now()) on conflict(uid,w) do update set state=excluded.state,reason=excluded.reason,actor=u,at=now();
 elsif action in ('adminFraud','adminAdjust') then
 if coalesce(length(reason),0)<4 or viewweek<>wk or id0 is null then raise exception 'reason';end if;
 perform pg_advisory_xact_lock(hashtextextended(target,0));
 if action='adminFraud' then
 select count(*) into affected from mrquest.log where uid=target and w=wk and category='fraud';
 insert into mrquest.log(uid,d,k,category,pts,note,actor) values(target,day0,'fraud:'||id0,'fraud',case affected when 0 then -5 when 1 then -10 else 0 end,reason,u) on conflict do nothing;
 else
 if abs((p->>'delta')::int)>100 then raise exception 'delta';end if;
 insert into mrquest.log(uid,d,k,category,pts,note,actor) values(target,day0,'adjust:'||id0,'adjust',(p->>'delta')::int,reason,u) on conflict do nothing;
 end if;end if;
 perform mrquest.settle(day0);
 return jsonb_build_object('week',viewweek,'today',day0,'tasks',(select jsonb_agg(t order by id desc) from mrquest.tasks t),
 'rows',(select jsonb_agg(jsonb_build_object('uid',a.uid,'name',b.label,'rank',pos,'points',points,'lessons',lessons,'days',days,'eligible',eligible,'review',c.state,'reason',c.reason,'request',z.body,'fraud',banned) order by pos) from mrquest.ranks a join mrquest.members b using(uid) left join mrquest.reviews c using(uid,w) left join mrquest.requests z using(uid,w) where a.w=viewweek),
 'log',(select jsonb_agg(j order by j.ts desc) from mrquest.log j where j.uid=target and j.w=viewweek));
end if;
if u<>'' then
 perform pg_advisory_xact_lock(hashtextextended(u,0));
 startat:=clock_timestamp();
 insert into mrquest.members(uid,label) values(u,left(coalesce(nullif(displayname,''),'Học viên'),60)) on conflict(uid) do update set label=excluded.label where displayname<>'' and mrquest.members.label<>excluded.label;
 select * into m from mrquest.members where uid=u;
 select coalesce((select points from mrquest.ranks where uid=u and w=wk),0) into oldpts;
 if action='visit' and m.last_day is distinct from day0 then
 update mrquest.members set last_day=day0,streak=case when last_day=day0-1 then streak+1 else 1 end where uid=u returning * into m;
 update mrquest.members set peak=greatest(peak,streak) where uid=u returning * into m;
 insert into mrquest.log(uid,d,k,category,pts,note) values(u,day0,'login:'||day0,'login',case when m.streak%7 in (4,0) then 10 else 5 end,'Đăng nhập · Ngày '||m.streak) on conflict do nothing;
 elsif action='consent' then update mrquest.members set consent=coalesce((p->>'yes')::boolean,false) where uid=u returning * into m;
 elsif action='request' then insert into mrquest.requests values(u,wk,left(p->>'body',400),now()) on conflict(uid,w) do update set body=excluded.body,submitted=now();
 elsif action='study' then
 if m.last_day is distinct from day0 then raise exception 'visit required';end if;
 if (select count(*) from mrquest.log where uid=u and category='lesson' and ts>now()-interval '1 minute')>=6 and not exists(select from mrquest.log where uid=u and w=wk and k=id0) then raise exception 'slow down';end if;
 if (p->>'level')::int between 0 and 6 then update mrquest.members set lvl=(p->>'level')::int where uid=u returning * into m;end if;
 insert into mrquest.progress select u,wk,id0,value::int from jsonb_array_elements_text(p->'items') on conflict do nothing;
 if (select count(*) from mrquest.progress where uid=u and w=wk and task=id0)>=(p->>'need')::int then
 insert into mrquest.log(uid,d,k,category,pts,note) values(u,day0,id0,'lesson',1,p->>'label') on conflict do nothing;
 if found then
 insert into mrquest.log(uid,d,k,category,pts,note)
 select u,day0,'refund:'||t.id,'refund',1,'Nộp muộn · '||t.title from mrquest.tasks t where t.recipient=u and t.until between wk and day0-1 and t.penalty=2 and (t.kind=typ or t.kind='all') and exists(select from mrquest.log where uid=u and k='late:'||t.id)
 and (select count(*) from mrquest.log where uid=u and d>=t.fromday and category='lesson' and (t.kind='all' or split_part(k,':',1)=t.kind))>=t.goal on conflict do nothing;
 end if;
 end if;
 end if;
 if action in ('study','visit') then
 insert into mrquest.log(uid,d,k,category,pts,note) select u,day0,code,'quest',reward,title from mrquest.missions(u,day0) where done>=goal on conflict do nothing;
 end if;
 select * into r from mrquest.ranks where uid=u and w=wk;
 insert into mrquest.badges select u,vv.title,day0 from (values ('Khởi đầu',r.lessons>=1),('Chăm chỉ',r.points>=30),('Bền bỉ',m.streak>=3),('Quyết tâm',m.streak>=5),('Ngọn lửa đầu tiên',m.streak>=7),('Học viên chăm chỉ',m.streak>=14),('Kỷ luật đồng',m.streak>=30),('Kỷ luật bạc',m.streak>=60),('Kỷ luật vàng',m.streak>=90),('Bền bỉ kim cương',m.streak>=180),('Huyền thoại MR LEE',m.streak>=365),('Bứt phá',r.points>=80),('Đạt mục tiêu',r.points>=101),('Xuất sắc',r.points>=150),('Chiến thần học tập',r.points>=200)) vv(title,ok) where vv.ok on conflict do nothing;
 personal:=jsonb_build_object('streak',m.streak,'peak',m.peak,'consent',m.consent,'points',coalesce(r.points,0),'rank',r.pos,'days',coalesce(r.days,0),'lessons',coalesce(r.lessons,0),'eligible',r.eligible,'previous',oldpts,
 'tasks',(select jsonb_agg(t) from mrquest.missions(u,day0) t),
 'badges',(select jsonb_agg(badge order by earned) from mrquest.badges where uid=u),
 'new',(select jsonb_agg(jsonb_build_object('title',note,'type',category,'points',pts,'key',k)) from mrquest.log where uid=u and ts>=startat),
 'history',(select jsonb_agg(jsonb_build_object('day',d,'at',ts,'name',note,'delta',pts,'type',category,'key',k) order by ts desc) from mrquest.log where uid=u and w=wk));
end if;
select jsonb_agg(jsonb_build_object('rank',pos,'name',case when b.consent then b.label else 'Học viên ẩn danh' end,'points',points,'lessons',lessons,'eligible',eligible,'me',a.uid=u) order by pos) into board from mrquest.ranks a join mrquest.members b using(uid) where w=wk;
return jsonb_build_object('week',wk,'today',day0,'me',personal,'rows',coalesce(board,'[]'::jsonb));
end $$;
