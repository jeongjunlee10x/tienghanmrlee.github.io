-- No values from Vault are returned to browser clients.
create function public.mrlee_vapid_v1(candidate jsonb default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare material text;
begin
 select decrypted_secret into material from vault.decrypted_secrets where name='mrlee_webpush_v1';
 if material is null and candidate is not null then
  perform pg_advisory_xact_lock(723154123);
  select decrypted_secret into material from vault.decrypted_secrets where name='mrlee_webpush_v1';
  if material is null then
   material:=candidate::text;
   perform vault.create_secret(material,'mrlee_webpush_v1');
  end if;
 end if;
 return material::jsonb;
end $$;
revoke all on function public.mrlee_vapid_v1(jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_vapid_v1(jsonb) to service_role;
