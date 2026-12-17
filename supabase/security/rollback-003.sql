-- Optional removal for an isolated environment or unused installation.
-- For a live service, first roll back the app and retain the private subscription
-- and event tables, including opt-outs. Export them through an authorized backup
-- process before planning any destructive removal.
begin;
lock table public.newsletter_subscribers in access exclusive mode;
do $$
begin
  if exists (select 1 from public.newsletter_subscribers) then
    raise exception 'Existing subscription records: preserve consent and suppression history; stop destructive rollback.';
  end if;
end;
$$;
drop function public.newsletter_apply(text,text,uuid,uuid);
drop function public.newsletter_request(text,text,text,text,text,text,text);
drop table public.newsletter_events;
drop table public.newsletter_rate_limits;
drop table public.newsletter_subscribers;
commit;
