alter table mrlee_social.entry add column opened timestamptz;
create index unread_messages on mrlee_social.entry(peer,author) where opened is null and peer is not null;
create function public.mrlee_inbox_v1(actor_uid text,p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,mrlee_social as $$
declare
  response jsonb; owner_id uuid; dialog uuid; list jsonb;
begin
 if p->>'op'='post' and p ? 'room' then raise exception 'invalid post';end if;
 response:=public.mrlee_social_v1(actor_uid,p);
 if response->>'joined' is distinct from 'true' then return response;end if;
 owner_id:=(response->>'id')::uuid;
 dialog:=(response->>'room')::uuid;
 if dialog is not null and p->>'active'='yes' and p->>'op'='read' and not p ? 'before' then
  update entry set opened=clock_timestamp() where peer=owner_id and author=dialog and opened is null
    and sent <= (select max((x->>'sent')::timestamptz) from jsonb_array_elements(response->'entries') x);
 end if;
 select coalesce(jsonb_agg(c || jsonb_build_object('unread',
  case when c->>'status'='friend' then (select count(*) from entry where peer=owner_id and author=(c->>'id')::uuid and opened is null) else 0 end) order by idx),'[]')
 into list from jsonb_array_elements(response->'contacts') with ordinality as a(c,idx);
 return response||jsonb_build_object('contacts',list);
end $$;
revoke all on function public.mrlee_inbox_v1(text,jsonb) from public,anon,authenticated;
grant execute on function public.mrlee_inbox_v1(text,jsonb) to service_role;
