-- Lost & Found Detective — Production Supabase Schema & Row Level Security (RLS)
-- Idempotent script: safe to run in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. User Profiles (public registration strictly defaults to 'user' role)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  city text default 'Community Member',
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);

-- Enforce case-insensitive unique email across all profiles
create unique index if not exists profiles_email_lower_uidx on public.profiles (lower(email));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    lower(new.email),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profiles for any auth.users created before this schema ran
insert into public.profiles (id, full_name, email, role)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  lower(u.email),
  'user'
from auth.users u
on conflict (id) do nothing;

-- 2. Lost & Found Items (public view excludes private_details)
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost', 'found')),
  name text not null,
  category text not null,
  description text not null,
  color text not null,
  brand text,
  date_time timestamptz not null,
  location text not null,
  lat double precision,
  lng double precision,
  distinguishing_features text,
  condition text,
  private_details text,
  image_url text,
  status text not null default 'open' check (
    status in ('open', 'match_found', 'verification_pending', 'verified', 'handover_approved', 'returned', 'closed')
  ),
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text not null,
  created_at timestamptz not null default now()
);

create or replace view public.public_items as
select
  id, type, name, category, description, color, brand,
  date_time, location, lat, lng, distinguishing_features,
  condition, image_url, status, reporter_name, created_at
from public.items;

revoke select on public.public_items from anon;
grant select on public.public_items to authenticated;

-- 3. AI / Multi-Agent Matches
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  lost_item_id uuid not null references public.items(id) on delete cascade,
  found_item_id uuid not null references public.items(id) on delete cascade,
  overall_confidence int not null check (overall_confidence between 0 and 100),
  image_similarity int not null,
  description_similarity int not null,
  location_compatibility int not null,
  time_compatibility int not null,
  verification_status text not null default 'not_started',
  owner_confirmed boolean not null default false,
  finder_verified boolean not null default false,
  handover_requested boolean not null default false,
  owner_handovered boolean not null default false,
  finder_handovered boolean not null default false,
  ai_summary text,
  agent_trace jsonb default '[]'::jsonb,
  is_live_agent_match boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.matches add column if not exists owner_confirmed boolean not null default false;
alter table public.matches add column if not exists finder_verified boolean not null default false;
alter table public.matches add column if not exists handover_requested boolean not null default false;
alter table public.matches add column if not exists owner_handovered boolean not null default false;
alter table public.matches add column if not exists finder_handovered boolean not null default false;

-- 4. Ownership Verifications
create table if not exists public.verifications (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  lost_item_id uuid not null references public.items(id) on delete cascade,
  found_item_id uuid not null references public.items(id) on delete cascade,
  claimant_id uuid references public.profiles(id) on delete set null,
  claimant_name text not null,
  status text not null default 'ready_for_submission',
  admin_review_state text not null default 'not_submitted',
  questions jsonb not null default '[]'::jsonb,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Recovery Tracking
create table if not exists public.recoveries (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  item_name text not null,
  claimant_name text not null,
  finder_name text not null,
  current_stage int not null default 1 check (current_stage between 1 and 5),
  handover_location text not null,
  scheduled_at timestamptz,
  stage_dates jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  action_url text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Direct Owner <-> Finder Match Chat Messages
create table if not exists public.match_messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  sender_name text not null,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists match_messages_match_id_created_idx
  on public.match_messages (match_id, created_at asc);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.matches enable row level security;
alter table public.verifications enable row level security;
alter table public.recoveries enable row level security;
alter table public.notifications enable row level security;
alter table public.match_messages enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Profiles RLS
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Users update own profile fields" on public.profiles;
create policy "Users update own profile fields"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

-- Items RLS (public reads go through public.public_items view)
drop policy if exists "Authenticated users can insert items" on public.items;
create policy "Authenticated users can insert items"
  on public.items for insert
  to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists "Reporters and admins can read full items" on public.items;
create policy "Reporters and admins can read full items"
  on public.items for select
  using (reporter_id = auth.uid() or public.is_admin());

drop policy if exists "Reporters and admins can update items" on public.items;
create policy "Reporters and admins can update items"
  on public.items for update
  using (reporter_id = auth.uid() or public.is_admin());

drop policy if exists "Reporters and admins can delete items" on public.items;
create policy "Reporters and admins can delete items"
  on public.items for delete
  using (reporter_id = auth.uid() or public.is_admin());

-- Matches RLS
drop policy if exists "Authenticated users view relevant matches or admin views all" on public.matches;
create policy "Authenticated users view relevant matches or admin views all"
  on public.matches for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.items i
      where (i.id = lost_item_id or i.id = found_item_id) and i.reporter_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users and admins manage matches" on public.matches;
create policy "Authenticated users and admins manage matches"
  on public.matches for all
  to authenticated
  using (public.is_admin() or exists (
    select 1 from public.items i
    where (i.id = lost_item_id or i.id = found_item_id) and i.reporter_id = auth.uid()
  ));

-- Verifications RLS
drop policy if exists "Claimants and admins view verifications" on public.verifications;
create policy "Claimants and admins view verifications"
  on public.verifications for select
  to authenticated
  using (
    claimant_id = (select auth.uid())
    or public.is_admin()
    or exists (
      select 1 from public.items i
      where (i.id = lost_item_id or i.id = found_item_id) and i.reporter_id = (select auth.uid())
    )
  );

drop policy if exists "Claimants update answers and admins review verifications" on public.verifications;
create policy "Claimants update answers and admins review verifications"
  on public.verifications for insert
  to authenticated
  with check (
    public.is_admin()
    or claimant_id = (select auth.uid())
    or exists (
      select 1 from public.items i
      where (i.id = lost_item_id or i.id = found_item_id) and i.reporter_id = (select auth.uid())
    )
  );

drop policy if exists "Claimants and admins update verifications" on public.verifications;
create policy "Claimants and admins update verifications"
  on public.verifications for update
  to authenticated
  using (
    public.is_admin()
    or claimant_id = (select auth.uid())
    or exists (
      select 1 from public.items i
      where i.id = lost_item_id and i.reporter_id = (select auth.uid())
    )
  )
  with check (
    public.is_admin()
    or claimant_id = (select auth.uid())
    or exists (
      select 1 from public.items i
      where i.id = lost_item_id and i.reporter_id = (select auth.uid())
    )
  );

-- Recoveries RLS
drop policy if exists "Authenticated users read recoveries and admins manage" on public.recoveries;
create policy "Authenticated users read recoveries and admins manage"
  on public.recoveries for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.items i
      where i.id = item_id and i.reporter_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.matches m
      join public.items i on (i.id = m.lost_item_id or i.id = m.found_item_id)
      where (m.lost_item_id = item_id or m.found_item_id = item_id)
        and i.reporter_id = (select auth.uid())
    )
  );

drop policy if exists "Admins manage recoveries" on public.recoveries;
create policy "Admins manage recoveries"
  on public.recoveries for all
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.items i
      where i.id = item_id and i.reporter_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.matches m
      join public.items i on (i.id = m.lost_item_id or i.id = m.found_item_id)
      where (m.lost_item_id = item_id or m.found_item_id = item_id)
        and i.reporter_id = (select auth.uid())
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.items i
      where i.id = item_id and i.reporter_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.matches m
      join public.items i on (i.id = m.lost_item_id or i.id = m.found_item_id)
      where (m.lost_item_id = item_id or m.found_item_id = item_id)
        and i.reporter_id = (select auth.uid())
    )
  );

-- Notifications RLS
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
  on public.notifications for update
  using (user_id = auth.uid());

drop policy if exists "Authenticated users insert notifications" on public.notifications;
create policy "Authenticated users insert notifications"
  on public.notifications for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications"
  on public.notifications for delete
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- Match Messages RLS (strictly limited to the lost/found reporters of that match or admins)
drop policy if exists "Match participants and admins read messages" on public.match_messages;
create policy "Match participants and admins read messages"
  on public.match_messages for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.matches m
      join public.items i on (i.id = m.lost_item_id or i.id = m.found_item_id)
      where m.id = match_id and i.reporter_id = (select auth.uid())
    )
  );

drop policy if exists "Match participants and admins send messages" on public.match_messages;
create policy "Match participants and admins send messages"
  on public.match_messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and (
      public.is_admin()
      or exists (
        select 1
        from public.matches m
        join public.items i on (i.id = m.lost_item_id or i.id = m.found_item_id)
        where m.id = match_id and i.reporter_id = (select auth.uid())
      )
    )
  );

-- Explicit Data API table privileges (required alongside RLS)
grant usage on schema public to anon, authenticated;
revoke select on public.public_items from anon;
grant select on public.public_items to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select, insert, update, delete on public.matches to authenticated;
grant select, insert, update, delete on public.verifications to authenticated;
grant select, insert, update, delete on public.recoveries to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert on public.match_messages to authenticated;

-- Enable live Postgres changes for match chat, notifications, and matches
do $$
begin
  alter publication supabase_realtime add table public.match_messages;
exception
  when duplicate_object or undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object or undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.matches;
exception
  when duplicate_object or undefined_object then null;
end $$;

-- Automatically notify the other participant whenever a match chat message is sent
create or replace function public.notify_on_match_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lost_reporter uuid;
  v_found_reporter uuid;
  v_item_name text;
  v_recipient uuid;
begin
  select li.reporter_id, fi.reporter_id, coalesce(li.name, fi.name, 'Matched Item')
  into v_lost_reporter, v_found_reporter, v_item_name
  from public.matches m
  left join public.items li on li.id = m.lost_item_id
  left join public.items fi on fi.id = m.found_item_id
  where m.id = new.match_id;

  if v_lost_reporter is not null and new.sender_id <> v_lost_reporter then
    v_recipient := v_lost_reporter;
  elsif v_found_reporter is not null and new.sender_id <> v_found_reporter then
    v_recipient := v_found_reporter;
  end if;

  if v_recipient is not null then
    insert into public.notifications (user_id, type, title, message, action_url, read)
    values (
      v_recipient,
      'chat_message',
      'New Message from ' || coalesce(new.sender_name, 'Member'),
      v_item_name || ': ' || left(new.body, 140),
      '/dashboard/matches?match=' || new.match_id::text,
      false
    );
  end if;

  return new;
end;
$$;

drop trigger if exists on_match_message_created on public.match_messages;
create trigger on_match_message_created
  after insert on public.match_messages
  for each row execute procedure public.notify_on_match_message();

-- Auto-sync verification (requires BOTH owner_confirmed + finder_verified) and return (requires BOTH handover flags)
create or replace function public.handle_match_handover_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.verification_status = 'dismissed' then
    return new;
  end if;

  if (new.owner_handovered = true and new.finder_handovered = true) or new.verification_status = 'returned' then
    new.verification_status := 'returned';
    new.owner_confirmed := true;
    new.finder_verified := true;
    new.owner_handovered := true;
    new.finder_handovered := true;
  elsif new.owner_confirmed = true and new.finder_verified = true then
    new.verification_status := 'verified';
  elsif new.finder_verified = true then
    new.verification_status := 'finder_verified';
  elsif new.owner_confirmed = true then
    new.verification_status := 'owner_confirmed';
  end if;

  return new;
end;
$$;

drop trigger if exists on_match_handover_before_update on public.matches;
create trigger on_match_handover_before_update
  before update on public.matches
  for each row execute procedure public.handle_match_handover_sync();

-- Automatically sync both items + notify counterparty on match verification and handover events
create or replace function public.notify_on_match_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lost_reporter uuid;
  v_found_reporter uuid;
  v_lost_name text;
  v_found_name text;
  v_item_name text;
  v_actor uuid := auth.uid();
begin
  select reporter_id, name into v_lost_reporter, v_lost_name
  from public.items where id = new.lost_item_id;

  select reporter_id, name into v_found_reporter, v_found_name
  from public.items where id = new.found_item_id;

  v_item_name := coalesce(v_lost_name, v_found_name, 'Matched Item');

  if tg_op = 'INSERT' then
    if v_lost_reporter is not null and (v_actor is null or v_lost_reporter <> v_actor) then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_lost_reporter,
        'match_alert',
        'Potential Match Found (' || new.overall_confidence || '%)',
        'A found report may match "' || v_item_name || '". Open Potential Matches to review.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;

    if v_found_reporter is not null and (v_actor is null or v_found_reporter <> v_actor)
       and v_found_reporter is distinct from v_lost_reporter then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_found_reporter,
        'match_alert',
        'Potential Match Found (' || new.overall_confidence || '%)',
        'A lost report matched "' || v_item_name || '". Open Potential Matches to review.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;
  elsif tg_op = 'UPDATE' then
    if (old.owner_confirmed is distinct from new.owner_confirmed)
       and new.owner_confirmed = true
       and new.finder_verified = false
       and v_found_reporter is not null
       and v_found_reporter is distinct from v_lost_reporter then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_found_reporter,
        'verification_request',
        'Owner Confirmed "Yes, It''s Mine"',
        'Lost owner confirmed "' || v_item_name || '". Complete Owner Verification (✓ / ✕) after chatting.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;

    if (old.finder_verified is distinct from new.finder_verified)
       and new.finder_verified = true
       and new.owner_confirmed = false
       and v_lost_reporter is not null then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_lost_reporter,
        'verification_request',
        'Finder Passed Owner Verification',
        'Finder verified your answers for "' || v_item_name || '". Click "Yes, It''s Mine" in Potential Matches to proceed.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;

    if old.verification_status is distinct from new.verification_status and new.verification_status = 'verified' then
      update public.items
      set status = 'handover_approved'
      where id in (new.lost_item_id, new.found_item_id)
        and status <> 'returned';

      if v_lost_reporter is not null then
        insert into public.notifications (user_id, type, title, message, action_url, read)
        values (
          v_lost_reporter,
          'ownership_confirmed',
          'Verified — Request Handover',
          'Both Owner and Finder verified "' || v_item_name || '". Click Request Handover in Potential Matches.',
          '/dashboard/matches?match=' || new.id::text,
          false
        );
      end if;

      if v_found_reporter is not null and v_found_reporter is distinct from v_lost_reporter then
        insert into public.notifications (user_id, type, title, message, action_url, read)
        values (
          v_found_reporter,
          'ownership_confirmed',
          'Verified — Ready to Handover',
          'Both sides verified "' || v_item_name || '". Click Handovered once you pass the item.',
          '/dashboard/matches?match=' || new.id::text,
          false
        );
      end if;
    end if;

    if (old.handover_requested is distinct from new.handover_requested)
       and new.handover_requested = true
       and new.verification_status = 'verified'
       and new.finder_handovered = false
       and v_found_reporter is not null
       and v_found_reporter is distinct from v_lost_reporter then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_found_reporter,
        'recovery_update',
        'Handover Requested for ' || v_item_name,
        'The lost item owner requested handover. Click Handovered once you hand over the item.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;

    if (old.finder_handovered is distinct from new.finder_handovered)
       and new.finder_handovered = true
       and new.verification_status <> 'returned'
       and v_lost_reporter is not null then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_lost_reporter,
        'recovery_update',
        'Finder Marked Handovered: ' || v_item_name,
        'Confirm Handovered or Not Handovered in Potential Matches to complete or update status.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;

    if (old.finder_handovered is distinct from new.finder_handovered)
       and new.finder_handovered = false
       and new.verification_status = 'verified'
       and v_found_reporter is not null
       and v_found_reporter is distinct from v_lost_reporter then
      insert into public.notifications (user_id, type, title, message, action_url, read)
      values (
        v_found_reporter,
        'verification_request',
        'Owner Marked Not Handovered Yet',
        'Lost owner reported "' || v_item_name || '" as Not Handovered yet. Coordinate handover again in chat.',
        '/dashboard/matches?match=' || new.id::text,
        false
      );
    end if;

    if old.verification_status is distinct from new.verification_status and new.verification_status = 'returned' then
      update public.items
      set status = 'returned'
      where id in (new.lost_item_id, new.found_item_id);

      -- Close any other open candidate matches referencing these completed items
      update public.matches
      set verification_status = 'dismissed'
      where id <> new.id
        and verification_status not in ('returned', 'dismissed')
        and (
          lost_item_id in (new.lost_item_id, new.found_item_id)
          or found_item_id in (new.lost_item_id, new.found_item_id)
        );

      update public.recoveries
      set current_stage = 5, updated_at = now()
      where item_id in (new.lost_item_id, new.found_item_id);

      if v_lost_reporter is not null then
        insert into public.notifications (user_id, type, title, message, action_url, read)
        values (
          v_lost_reporter,
          'item_returned',
          'Status Completed: ' || v_item_name,
          'Handover confirmed by both parties. Status is now Completed and archived in Past / History.',
          '/dashboard/matches?match=' || new.id::text,
          false
        );
      end if;

      if v_found_reporter is not null and v_found_reporter is distinct from v_lost_reporter then
        insert into public.notifications (user_id, type, title, message, action_url, read)
        values (
          v_found_reporter,
          'item_returned',
          'Status Completed: ' || v_item_name,
          'Handover confirmed by both parties. Status is now Completed and archived in Past / History.',
          '/dashboard/matches?match=' || new.id::text,
          false
        );
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_match_event_notify on public.matches;
create trigger on_match_event_notify
  after insert or update on public.matches
  for each row execute procedure public.notify_on_match_event();

-- Storage Bucket for Item Photographs
insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view item images" on storage.objects;
create policy "Public can view item images"
  on storage.objects for select
  using (bucket_id = 'item-images');

drop policy if exists "Authenticated users can upload item images" on storage.objects;
create policy "Authenticated users can upload item images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'item-images');
