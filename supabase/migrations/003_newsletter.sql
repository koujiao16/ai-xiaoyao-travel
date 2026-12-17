begin;

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email)) and char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  subscribed_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  source_page text not null check (char_length(source_page) <= 180 and source_page ~ '^/[A-Za-z0-9/_-]*$'),
  language text not null check (language in ('zh', 'en')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  consent_at timestamptz not null,
  privacy_version text not null check (char_length(privacy_version) between 1 and 40),
  confirmation_hash text unique,
  confirmation_expires_at timestamptz,
  unsubscribe_hash text unique,
  check (status <> 'confirmed' or confirmed_at is not null),
  check (status <> 'unsubscribed' or unsubscribed_at is not null)
);

create table public.newsletter_events (
  id bigint generated always as identity primary key,
  subscriber_id uuid not null references public.newsletter_subscribers(id) on delete cascade,
  event text not null check (event in ('requested', 'confirmed', 'unsubscribed', 'admin_unsubscribed')),
  occurred_at timestamptz not null default now(),
  actor_id uuid,
  source_page text,
  language text,
  privacy_version text
);

create table public.newsletter_rate_limits (
  ip_hash text not null,
  bucket_date date not null,
  hits integer not null,
  primary key (ip_hash, bucket_date)
);

create index newsletter_subscribers_recent on public.newsletter_subscribers (subscribed_at desc, id desc);
create index newsletter_events_subscriber on public.newsletter_events (subscriber_id, occurred_at desc);
create index newsletter_rate_limits_date on public.newsletter_rate_limits (bucket_date);

alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_events enable row level security;
alter table public.newsletter_rate_limits enable row level security;
revoke all on public.newsletter_subscribers, public.newsletter_events, public.newsletter_rate_limits from public, anon, authenticated;
grant select (id, email, subscribed_at, confirmed_at, unsubscribed_at, source_page, language, status, consent_at, privacy_version)
  on public.newsletter_subscribers to authenticated;
grant select on public.newsletter_events to authenticated;
grant select, insert, update, delete on public.newsletter_subscribers, public.newsletter_events, public.newsletter_rate_limits to service_role;
grant usage on sequence public.newsletter_events_id_seq to service_role;
create policy newsletter_admin_read on public.newsletter_subscribers for select to authenticated using ((select public.is_admin()));
create policy newsletter_admin_history on public.newsletter_events for select to authenticated using ((select public.is_admin()));

create function public.newsletter_request(
  p_email text, p_source text, p_language text, p_version text, p_confirmation text, p_unsubscribe text, p_ip text
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid;
  v_today date := (now() at time zone 'UTC')::date;
  v_hits integer;
begin
  insert into public.newsletter_rate_limits (ip_hash, bucket_date, hits) values (p_ip, v_today, 1)
  on conflict (ip_hash, bucket_date) do update set hits = least(public.newsletter_rate_limits.hits + 1, 9)
  returning hits into v_hits;
  if v_hits > 8 then return false; end if;
  if random() < 0.025 then
    delete from public.newsletter_rate_limits where bucket_date < v_today - 2;
  end if;

  insert into public.newsletter_subscribers (email, source_page, language, consent_at, privacy_version, confirmation_hash, confirmation_expires_at, unsubscribe_hash)
  values (p_email, p_source, p_language, now(), p_version, p_confirmation, now() + interval '24 hours', p_unsubscribe)
  on conflict (email) do update set
    source_page = excluded.source_page, language = excluded.language, consent_at = excluded.consent_at,
    privacy_version = excluded.privacy_version, status = 'pending', confirmed_at = null,
    confirmation_hash = excluded.confirmation_hash, confirmation_expires_at = excluded.confirmation_expires_at,
    unsubscribe_hash = excluded.unsubscribe_hash
  where public.newsletter_subscribers.status <> 'confirmed'
    and (public.newsletter_subscribers.status = 'unsubscribed' or public.newsletter_subscribers.consent_at < now() - interval '90 seconds')
  returning id into v_id;
  if v_id is null then return false; end if;
  insert into public.newsletter_events (subscriber_id, event, source_page, language, privacy_version) values (v_id, 'requested', p_source, p_language, p_version);
  return true;
end;
$$;

create function public.newsletter_apply(p_action text, p_hash text, p_id uuid default null, p_actor uuid default null)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid;
  v_event text;
begin
  if p_action = 'confirm' then
    update public.newsletter_subscribers
    set status = 'confirmed', confirmed_at = now(), unsubscribed_at = null, confirmation_hash = null, confirmation_expires_at = null
    where confirmation_hash = p_hash and status = 'pending' and confirmation_expires_at > now()
    returning id into v_id;
    v_event := 'confirmed';
  elsif p_action = 'unsubscribe' then
    update public.newsletter_subscribers
    set status = 'unsubscribed', unsubscribed_at = now(), confirmation_hash = null, confirmation_expires_at = null
    where unsubscribe_hash = p_hash and status <> 'unsubscribed'
    returning id into v_id;
    v_event := 'unsubscribed';
  elsif p_action = 'admin_unsubscribe' and p_actor is not null then
    update public.newsletter_subscribers
    set status = 'unsubscribed', unsubscribed_at = now(), confirmation_hash = null, confirmation_expires_at = null
    where id = p_id and status <> 'unsubscribed'
    returning id into v_id;
    v_event := 'admin_unsubscribed';
  end if;
  if v_id is null then return false; end if;
  insert into public.newsletter_events (subscriber_id, event, actor_id) values (v_id, v_event, p_actor);
  return true;
end;
$$;

revoke all on function public.newsletter_request(text,text,text,text,text,text,text) from public, anon, authenticated;
revoke all on function public.newsletter_apply(text,text,uuid,uuid) from public, anon, authenticated;
grant execute on function public.newsletter_request(text,text,text,text,text,text,text), public.newsletter_apply(text,text,uuid,uuid) to service_role;
commit;
