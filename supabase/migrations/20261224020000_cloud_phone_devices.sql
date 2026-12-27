-- Cloud Phone: multi-platform device registry
-- Supports android-physical, android-virtual, ios-physical, ios-simulator providers

create type public.cloud_phone_provider as enum (
  'android-physical',
  'android-virtual',
  'ios-physical',
  'ios-simulator'
);

create type public.cloud_phone_status as enum (
  'enrolling',
  'enrolled',
  'provisioning',
  'ready',
  'paused',
  'closing',
  'closed',
  'failed',
  'offline'
);

create type public.cloud_phone_session_state as enum (
  'requested',
  'connecting',
  'active',
  'paused',
  'disconnected',
  'ended',
  'failed'
);

create table public.cloud_phone_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider public.cloud_phone_provider not null,
  name text not null check (length(name) between 1 and 240),
  model text not null,
  platform_version text not null,
  serial text not null,
  status public.cloud_phone_status not null default 'enrolling',
  runtime_id text,
  storage_reference text,
  capabilities jsonb not null default '{}'::jsonb,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider, serial)
);

create index idx_cloud_phone_devices_user on public.cloud_phone_devices(user_id);
create index idx_cloud_phone_devices_provider on public.cloud_phone_devices(provider);
create index idx_cloud_phone_devices_status on public.cloud_phone_devices(status);

alter table public.cloud_phone_devices enable row level security;

create policy "users read own cloud phone devices"
  on public.cloud_phone_devices for select
  to authenticated
  using (user_id = auth.uid());

create policy "users manage own cloud phone devices"
  on public.cloud_phone_devices for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke insert, update, delete on public.cloud_phone_devices from anon, authenticated;

create table public.cloud_phone_sessions (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.cloud_phone_devices(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  state public.cloud_phone_session_state not null default 'requested',
  connection_type text not null check (connection_type in ('local-bridge','cloudflare-tunnel','websocket')),
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  ended_at timestamptz
);

create index idx_cloud_phone_sessions_device on public.cloud_phone_sessions(device_id);
create index idx_cloud_phone_sessions_user on public.cloud_phone_sessions(user_id);
create index idx_cloud_phone_sessions_state on public.cloud_phone_sessions(state);

alter table public.cloud_phone_sessions enable row level security;

create policy "users read own cloud phone sessions"
  on public.cloud_phone_sessions for select
  to authenticated
  using (user_id = auth.uid());

create policy "users manage own cloud phone sessions"
  on public.cloud_phone_sessions for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke insert, update, delete on public.cloud_phone_sessions from anon, authenticated;

-- Fail safely rather than deleting or silently rewriting pre-existing sessions.
do $
begin
  if exists (
    select 1
    from public.cloud_phone_sessions
    where state in ('connecting', 'active', 'paused')
    group by device_id
    having count(*) > 1
  ) then
    raise exception 'Cloud Phone migration blocked: duplicate active sessions exist; reconcile them before applying the unique index.';
  end if;
end
$;

-- Enforce one live session per device under concurrent create_session requests.
create unique index idx_cloud_phone_sessions_one_active
  on public.cloud_phone_sessions(device_id)
  where state in ('connecting', 'active', 'paused');
