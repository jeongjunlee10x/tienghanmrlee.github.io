
-- Apply only once on the existing project. No student records are touched.
create table if not exists public.mrlee_ai_budget (
  day date not null, subject text not null, count integer not null check(count>=0),
  primary key(day,subject)
);
alter table public.mrlee_ai_budget enable row level security;
revoke all on public.mrlee_ai_budget from public, anon, authenticated;
grant select,insert,update,delete on public.mrlee_ai_budget to service_role;
create or replace function public.mrlee_ai_reserve(uid text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare d date := (now() at time zone 'UTC')::date; n int; u int;
begin
 if uid is null or length(uid) not between 1 and 128 then return false;end if;
 insert into public.mrlee_ai_budget values(d,'global',0) on conflict do nothing;
 select count into n from public.mrlee_ai_budget where day=d and subject='global' for update;
 if n>=40 then return false;end if;
 insert into public.mrlee_ai_budget values(d,'user:'||uid,0) on conflict do nothing;
 select count into u from public.mrlee_ai_budget where day=d and subject='user:'||uid for update;
 if u>=8 then return false;end if;
 update public.mrlee_ai_budget set count=count+1 where day=d and subject in ('global','user:'||uid);
 delete from public.mrlee_ai_budget where day<d-2;
 return true;
end $$;
revoke all on function public.mrlee_ai_reserve(text) from public, anon, authenticated;
grant execute on function public.mrlee_ai_reserve(text) to service_role;
