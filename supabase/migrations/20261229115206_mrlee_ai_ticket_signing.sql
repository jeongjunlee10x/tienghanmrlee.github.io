-- One private signing seed, generated in Vault, never exported to a client or Git.
do $$
begin
  if not exists(select 1 from vault.secrets where name='mrlee_ai_ticket_signing_v1') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'mrlee_ai_ticket_signing_v1','Short-lived MR LEE AI request signing');
  end if;
end $$;
create or replace function public.mrlee_ai_ticket_seed() returns text
language sql stable security invoker set search_path='' as $$
  select decrypted_secret from vault.decrypted_secrets where name='mrlee_ai_ticket_signing_v1'
$$;
revoke all on function public.mrlee_ai_ticket_seed() from public,anon,authenticated;
grant execute on function public.mrlee_ai_ticket_seed() to service_role;
