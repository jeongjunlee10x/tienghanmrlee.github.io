-- Manual deployment step AFTER delivery and logout tests on real devices.
-- Requires pg_net, pg_cron and matching high-entropy secrets in Supabase Vault
-- (mrlee_push_worker) and Edge Function secrets (MRLEE_PUSH_WORKER).
-- The cron command contains no credential. No HTTP requests without opt-in.
do $$begin
 if not exists(select from pg_extension where extname='pg_net') or
    not exists(select from vault.decrypted_secrets where name='mrlee_push_worker' and length(decrypted_secret)>=32)
 then raise exception 'Missing push worker prerequisites';end if;
end $$;
select cron.schedule('mrlee-webpush-v1','* * * * *',$job$
 select net.http_post(
  url:='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-push',
  headers:=jsonb_build_object('Content-Type','application/json','x-mrlee-worker',s.decrypted_secret),
  body:='{}'::jsonb,timeout_milliseconds:=15000)
 from vault.decrypted_secrets s
 where s.name='mrlee_push_worker' and (
  exists(select from mrlee_social.delivery where state='ready' and attempts<3 and due<=now() and created>=now()-interval '10 minutes') or
  exists(select from mrlee_social.device where enabled and reminders>0 and
    to_char(now() at time zone zone,'HH24:MI') in ('06:30','11:30','15:00','19:30','21:30'))
 );
$job$);
