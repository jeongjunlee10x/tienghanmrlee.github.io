create or replace function public.mrlee_admin_student_detail(sid uuid, section text default 'summary', start_at int default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 u text; result jsonb; wk date:=date_trunc('week',now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 if not exists(select 1 from public.mrlee_admins a join auth.sessions s on s.user_id=a.user_id where a.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id') then
  raise insufficient_privilege using message='Admin required';
 end if;
 if start_at is null or start_at<0 then raise invalid_parameter_value; end if;
 select nullif(firebase_uid,'') into strict u from public.mrlee_students where id=sid;
 if section='summary' then
  return jsonb_build_object('points',coalesce((select points from mrquest.ranks where uid=u and w=wk),0),
   'streak',coalesce((select streak from mrquest.members where uid=u),0),
   'days',coalesce((select days from mrquest.ranks where uid=u and w=wk),0),
   'lessons',coalesce((select lessons from mrquest.ranks where uid=u and w=wk),0),
   'gold',(select gold from public.mrlee_arena_wallets where firebase_uid=u),
   'events',(select count(*) from public.mrlee_learning_events where student_id=sid),
   'tests',(select count(*) from public.mrlee_scores where student_id=sid));
 elsif section='activity' then
  select jsonb_agg(x) into result from (select happened_at as t,coalesce(title,kind) as label,kind as val from public.mrlee_learning_events where student_id=sid order by happened_at desc,id limit 7 offset start_at)x;
 elsif section='scores' then
  select jsonb_agg(x) into result from (select exam_date as t,exam_title as label,concat(score,' / ',max_score) as val from public.mrlee_scores where student_id=sid order by exam_date desc,id limit 7 offset start_at)x;
 elsif section='game' then
  select jsonb_agg(x) into result from (select created_at as t,reason as label,gold_delta||' G' as val from public.mrlee_arena_wallet_ledger where firebase_uid=u order by created_at desc,id limit 7 offset start_at)x;
 elsif section in ('study','login','points','interview','topik') then
  select jsonb_agg(x) into result from (select ts as t,note as label,pts||' điểm' as val from mrquest.log where uid=u and
    (section='points' or section='study' and category='lesson' or section='login' and category='login' or section='interview' and k like 'interview:%' or section='topik' and (split_part(k,':',1) in ('read','write','toplisten','mock') or note ilike '%topik%'))
    order by ts desc,k limit 7 offset start_at)x;
 else raise invalid_parameter_value; end if;
 return coalesce(result,'[]'::jsonb);
end $$;
revoke all on function public.mrlee_admin_student_detail(uuid,text,int) from public,anon;
grant execute on function public.mrlee_admin_student_detail(uuid,text,int) to authenticated;