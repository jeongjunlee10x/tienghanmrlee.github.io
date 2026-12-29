create table public.mrlee_ai_reviews(
 id uuid primary key default gen_random_uuid(),owner_uid text not null,ref uuid not null,
 created_at timestamptz not null default now(), kind text not null, title text not null,
 status text not null default 'grading' check(status in ('grading','review','graded','approved')),
 work jsonb, result jsonb, teacher jsonb, ticket uuid, unique(owner_uid,ref)
);
alter table public.mrlee_ai_reviews enable row level security;
revoke all on public.mrlee_ai_reviews from public,anon,authenticated;
grant select,insert,update,delete on public.mrlee_ai_reviews to service_role;
grant select(id,owner_uid,created_at,kind,title,status,work,result,teacher) on public.mrlee_ai_reviews to authenticated;
create policy admin_only on public.mrlee_ai_reviews for select to authenticated using
(exists(select 1 from public.mrlee_admins where user_id=(select auth.uid())));
create index mrlee_ai_recent on public.mrlee_ai_reviews(owner_uid,created_at desc);
create or replace function public.mrlee_ai_quota() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtext(new.owner_uid));
 if (select count(*) from public.mrlee_ai_reviews where owner_uid=new.owner_uid and created_at>now()-interval '24 hours')>=16
 or exists(select 1 from public.mrlee_ai_reviews where owner_uid=new.owner_uid and created_at>now()-interval '4 seconds')
 then raise exception 'quota';end if;
 return new;
end$$;
revoke all on function public.mrlee_ai_quota() from public,anon,authenticated;
create trigger check_ai_usage before insert on public.mrlee_ai_reviews for each row execute function public.mrlee_ai_quota();
create function public.mrlee_ai_review_save(job uuid,mark int,note text) returns void language plpgsql security definer set search_path='' as $$
declare r public.mrlee_ai_reviews;
begin
 if not exists(select 1 from public.mrlee_admins a join auth.sessions s on a.user_id=s.user_id where a.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id') then raise insufficient_privilege;end if;
 select * into strict r from public.mrlee_ai_reviews where id=job for update;
 if mark is null or mark<0 or mark>(case r.kind when '51' then 10 when '52' then 10 when '53' then 30 when '54' then 50 else 100 end) or note is null or length(trim(note)) not between 3 and 1500 or r.status='grading' then raise invalid_parameter_value;end if;
 update public.mrlee_ai_reviews set status='approved',teacher=coalesce(teacher,'[]'::jsonb)||jsonb_build_array(jsonb_build_object('at',now(),'by',auth.uid(),'score',mark,'feedback',trim(note))) where id=job;
end$$;
revoke all on function public.mrlee_ai_review_save(uuid,int,text) from public,anon;
grant execute on function public.mrlee_ai_review_save(uuid,int,text) to authenticated;
select cron.schedule('mrlee-grade-cleanup','*/10 * * * *',$job$
 update public.mrlee_ai_reviews set status='review',ticket=null where status='grading' and created_at<now()-interval '4 minutes';
 update public.mrlee_ai_reviews set work=null where work is not null and created_at<now()-interval '30 days';
$job$);