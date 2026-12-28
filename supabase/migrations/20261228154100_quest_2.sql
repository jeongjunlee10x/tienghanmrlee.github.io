create extension if not exists pg_cron;
select cron.schedule('mrquest-v1-close','0 17 * * *',$job$select mrquest.settle((now() at time zone 'Asia/Ho_Chi_Minh')::date)$job$);
create function mrquest.game_complete() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.total>0 and exists(select from mrquest.members where uid=new.firebase_uid) then
 perform public.mrquest_v1(new.firebase_uid,(select label from mrquest.members where uid=new.firebase_uid),'study',jsonb_build_object('id','game:'||new.cap||'.'||new.bai,'items',array[0],'need',1,'label','Game Zone · Cấp '||new.cap||' bài '||new.bai)); end if;
 return new;
exception when others then raise warning 'Quest game pending %',sqlstate;return new;end $$;
revoke all on function mrquest.game_complete() from public,anon,authenticated;
create trigger mrquest_game_complete after insert on public.mrlee_game_attempts for each row execute function mrquest.game_complete();