-- PartsLoop schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Member',
  organization text,
  created_at timestamptz not null default now()
);

create table if not exists public.parts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 100),
  category text not null,
  condition text not null check (condition in ('New surplus','Tested working','Used - working','For repair','Untested')),
  quantity integer not null check (quantity >= 0),
  compatibility text not null default '',
  description text not null default '',
  location text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  part_id uuid not null references public.parts(id) on delete restrict,
  requester_id uuid not null references auth.users(id) on delete restrict,
  owner_id uuid not null references auth.users(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  status text not null default 'reserved'
    check (status in ('reserved','collected','confirmed','cancelled')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory_events (
  id uuid primary key default gen_random_uuid(),
  part_id uuid references public.parts(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  reservation_id uuid references public.reservations(id) on delete set null,
  event_type text not null,
  quantity_delta integer not null default 0,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists parts_category_idx on public.parts(category);
create index if not exists parts_owner_idx on public.parts(owner_id);
create index if not exists reservations_part_status_idx on public.reservations(part_id, status);
create index if not exists events_created_idx on public.inventory_events(created_at desc);

alter table public.profiles enable row level security;
alter table public.parts enable row level security;
alter table public.reservations enable row level security;
alter table public.inventory_events enable row level security;

create policy "Profiles readable by authenticated users" on public.profiles
for select to authenticated using (true);
create policy "Users manage own profile" on public.profiles
for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Authenticated users can view parts" on public.parts
for select to authenticated using (true);
create policy "Owners insert parts" on public.parts
for insert to authenticated with check (owner_id = auth.uid());
create policy "Owners update parts" on public.parts
for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "Reservation parties can view reservations" on public.reservations
for select to authenticated using (requester_id = auth.uid() or owner_id = auth.uid());
create policy "Requesters create reservations" on public.reservations
for insert to authenticated with check (requester_id = auth.uid());
create policy "Parties update reservations" on public.reservations
for update to authenticated using (requester_id = auth.uid() or owner_id = auth.uid())
with check (requester_id = auth.uid() or owner_id = auth.uid());

create policy "Authenticated users view inventory events" on public.inventory_events
for select to authenticated using (true);
create policy "Authenticated users add inventory events" on public.inventory_events
for insert to authenticated with check (actor_id = auth.uid());

-- Create profile automatically on sign-up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Member'))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Reservation is atomic: lock stock row, calculate active holds, then insert.
create or replace function public.reserve_part(p_part_id uuid, p_quantity integer, p_note text default '')
returns public.reservations language plpgsql security definer set search_path = public as $$
declare
  v_part public.parts%rowtype;
  v_held integer;
  v_res public.reservations%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'Quantity must be at least 1'; end if;
  select * into v_part from public.parts where id = p_part_id for update;
  if not found then raise exception 'Part not found'; end if;
  if v_part.owner_id = auth.uid() then raise exception 'You cannot reserve your own listing'; end if;
  select coalesce(sum(quantity),0) into v_held from public.reservations
    where part_id = p_part_id and status in ('reserved','collected');
  if p_quantity > v_part.quantity - v_held then raise exception 'Not enough available quantity'; end if;
  insert into public.reservations(part_id, requester_id, owner_id, quantity, note)
    values (p_part_id, auth.uid(), v_part.owner_id, p_quantity, coalesce(p_note,'')) returning * into v_res;
  insert into public.inventory_events(part_id, actor_id, reservation_id, event_type, quantity_delta, details)
    values (p_part_id, auth.uid(), v_res.id, 'reservation_created', 0,
      jsonb_build_object('quantity', p_quantity));
  return v_res;
end;
$$;

-- Allowed transitions are validated server-side. Confirming reduces stock once.
create or replace function public.update_reservation_status(p_reservation_id uuid, p_status text)
returns public.reservations language plpgsql security definer set search_path = public as $$
declare
  v_res public.reservations%rowtype;
  v_part public.parts%rowtype;
begin
  if p_status not in ('collected','confirmed','cancelled') then raise exception 'Invalid status'; end if;
  select * into v_res from public.reservations where id = p_reservation_id for update;
  if not found then raise exception 'Reservation not found'; end if;
  if auth.uid() not in (v_res.requester_id, v_res.owner_id) then raise exception 'Not permitted'; end if;
  if v_res.status = 'confirmed' or v_res.status = 'cancelled' then raise exception 'Reservation is already closed'; end if;
  if p_status = 'collected' and auth.uid() <> v_res.owner_id then raise exception 'Only the listing owner can mark collected'; end if;
  if p_status = 'confirmed' and auth.uid() <> v_res.requester_id then raise exception 'Only the requester can confirm'; end if;
  if p_status = 'confirmed' and v_res.status <> 'collected' then raise exception 'Mark collected before confirmation'; end if;
  if p_status = 'collected' and v_res.status <> 'reserved' then raise exception 'Only reserved requests can be collected'; end if;
  if p_status = 'cancelled' and v_res.status not in ('reserved','collected') then raise exception 'Cannot cancel this reservation'; end if;
  if p_status = 'confirmed' then
    select * into v_part from public.parts where id = v_res.part_id for update;
    if v_part.quantity < v_res.quantity then raise exception 'Inventory changed; contact the listing owner'; end if;
    update public.parts set quantity = quantity - v_res.quantity, updated_at = now() where id = v_res.part_id;
  end if;
  update public.reservations set status = p_status, updated_at = now()
    where id = p_reservation_id returning * into v_res;
  insert into public.inventory_events(part_id, actor_id, reservation_id, event_type, quantity_delta, details)
    values (v_res.part_id, auth.uid(), v_res.id, 'reservation_' || p_status,
      case when p_status = 'confirmed' then -v_res.quantity else 0 end,
      jsonb_build_object('status', p_status, 'quantity', v_res.quantity));
  return v_res;
end;
$$;

-- Prevent clients from bypassing the row-locking RPC with direct reservation writes.
revoke insert, update, delete on public.reservations from authenticated;

grant execute on function public.reserve_part(uuid, integer, text) to authenticated;
grant execute on function public.update_reservation_status(uuid, text) to authenticated;
