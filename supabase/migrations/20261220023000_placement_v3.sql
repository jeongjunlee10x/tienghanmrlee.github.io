create table public.mrlee_placement_v3 (
 id uuid primary key default gen_random_uuid(), form text unique not null,
 level text not null check (level in ('sc1','sc2','tc1','tc2')),
 created_at timestamptz not null default now(), expires_at timestamptz not null,
 paper jsonb not null, submitted_at timestamptz, student text, birth date,
 answers jsonb, writing jsonb, listening smallint, reading smallint,
 ai_consent boolean not null default false, ai_ticket uuid, ai jsonb,
 teacher_score integer check(teacher_score between 0 and 100),
 teacher_notes text check(length(teacher_notes)<=5000), assigned_class text check(length(assigned_class)<=100)
);
alter table public.mrlee_placement_v3 enable row level security;
revoke all on public.mrlee_placement_v3 from public, anon, authenticated;
grant select, update(teacher_score,teacher_notes,assigned_class) on public.mrlee_placement_v3 to authenticated;
grant select, insert, update on public.mrlee_placement_v3 to service_role;
create policy placement_v3_read on public.mrlee_placement_v3 for select to authenticated using (
 submitted_at is not null and exists(select 1 from public.mrlee_admins where user_id=(select auth.uid())));
create policy placement_v3_review on public.mrlee_placement_v3 for update to authenticated using (
 submitted_at is not null and exists(select 1 from public.mrlee_admins where user_id=(select auth.uid()))) with check (
 submitted_at is not null and exists(select 1 from public.mrlee_admins where user_id=(select auth.uid())));
create index placement_v3_submitted on public.mrlee_placement_v3(submitted_at desc) where submitted_at is not null;
create index placement_v3_expiry on public.mrlee_placement_v3(expires_at) where submitted_at is null;

