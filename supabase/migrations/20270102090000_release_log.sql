-- Only content identifiers are public. No executable URLs, user fields or tokens.
create table public.mrlee_release_log (
  id bigint generated always as identity primary key,
  component text not null check(component in ('web','book','speech','cards','topik','workbook','app','ai')),
  digest text not null check(digest ~ '^[a-f0-9]{64}$'),
  predecessor bigint not null check(predecessor >= 0),
  published_at timestamptz not null default clock_timestamp(),
  unique (component,predecessor)
);
alter table public.mrlee_release_log enable row level security;
revoke all on public.mrlee_release_log from public,anon,authenticated;
grant select on public.mrlee_release_log to anon,authenticated;
grant insert(component,digest,predecessor) on public.mrlee_release_log to authenticated;
create policy release_read on public.mrlee_release_log for select to anon,authenticated using (true);
create policy release_append on public.mrlee_release_log for insert to authenticated
with check (exists(select 1 from public.mrlee_admins where user_id=(select auth.uid())));
create function public.mrlee_check_release() returns trigger
language plpgsql security invoker set search_path='' as $$
declare prior public.mrlee_release_log%rowtype;
begin
 select * into prior from public.mrlee_release_log where component=new.component order by id desc limit 1;
 if coalesce(prior.id,0)<>new.predecessor or prior.digest=new.digest then
   raise exception 'Release changed or already published';
 end if;
 return new;
end $$;
revoke execute on function public.mrlee_check_release() from public,anon,authenticated;
create trigger release_chain before insert on public.mrlee_release_log
for each row execute function public.mrlee_check_release();
create view public.mrlee_release_current with (security_invoker=true) as
select distinct on(component) * from public.mrlee_release_log order by component,id desc;
revoke all on public.mrlee_release_current from public,anon,authenticated;
grant select on public.mrlee_release_current to anon,authenticated;
