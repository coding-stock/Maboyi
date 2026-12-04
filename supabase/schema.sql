-- =====================================================================
-- MABOYI FAMILY: database setup
-- Run this whole file once in Supabase: SQL Editor → New query → Run
-- =====================================================================

-- ---------- Tables ----------
create table profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  name           text not null,
  role           text not null default 'ben' check (role in ('ben', 'mgt')),  -- ben = beneficiary, mgt = management
  beneficiary_no int  not null unique check (beneficiary_no between 1 and 17) -- everyone is a beneficiary: position in the list of 17, from 1 (see bottom of file)
);

create table rents (
  id         uuid primary key default gen_random_uuid(),
  date       date    not null,
  property   text    not null,
  amount     numeric not null check (amount > 0),
  note       text    not null default '',
  created_at timestamptz not null default now()
);

create table expenses (
  id         uuid primary key default gen_random_uuid(),
  date       date    not null,
  property   text    not null default '',          -- '' = general
  amount     numeric not null check (amount > 0),
  category   text    not null default 'Other',
  descr      text    not null default '',
  is_tax     boolean not null default false,       -- counts toward the tax backlog
  created_at timestamptz not null default now()
);

create table reserves (
  id         uuid primary key default gen_random_uuid(),
  date       date    not null,
  total      numeric not null check (total >= 0),  -- reserve total after this change
  note       text    not null default '',
  created_at timestamptz not null default now()
);

create table distributions (
  id         uuid primary key default gen_random_uuid(),
  date       date    not null,
  total      numeric not null check (total > 0),
  descr      text    not null default '',
  created_at timestamptz not null default now()
);

create table distribution_payments (
  distribution_id uuid references distributions(id) on delete cascade,
  beneficiary_no  int  check (beneficiary_no between 1 and 17),
  sent            boolean not null default false,
  confirmed       boolean not null default false,
  primary key (distribution_id, beneficiary_no)
);

create table app_settings (
  id         int primary key default 1 check (id = 1),   -- always one row
  tax_target numeric not null default 0                  -- total tax backlog to clear
);
insert into app_settings (id) values (1);

-- ---------- Helper functions ----------
create function is_member() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid()) $$;

create function is_manager() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'mgt') $$;

-- Every new distribution automatically gets one payment row per beneficiary (1..17)
create function create_payments() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  insert into distribution_payments (distribution_id, beneficiary_no)
  select new.id, g from generate_series(1, 17) g;
  return new;
end;
$$;

create trigger distributions_create_payments
after insert on distributions
for each row execute function create_payments();

-- A beneficiary can only confirm THEIR OWN payment, and only after it was marked sent
create function confirm_payment(p_distribution uuid) returns void
language plpgsql security definer set search_path = public as
$$
begin
  update distribution_payments
     set confirmed = true
   where distribution_id = p_distribution
     and sent
     and beneficiary_no = (select beneficiary_no from profiles where id = auth.uid());
  if not found then
    raise exception 'Nothing to confirm';
  end if;
end;
$$;

revoke execute on function confirm_payment(uuid) from public, anon;
grant  execute on function confirm_payment(uuid) to authenticated;

-- A manager can set a new password for anyone (app: Manage → Reset a password)
create or replace function reset_password(p_no int, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as
$$
begin
  if not is_manager() then
    raise exception 'Managers only';
  end if;
  if p_password is null or length(p_password) < 6 then
    raise exception 'Password must be at least 6 characters';
  end if;

  update auth.users
     set encrypted_password = crypt(p_password, gen_salt('bf')),
         updated_at = now()
   where id = (select id from profiles where beneficiary_no = p_no);

  if not found then
    raise exception 'This person has not signed up yet';
  end if;
end;
$$;

revoke execute on function reset_password(int, text) from public, anon;
grant  execute on function reset_password(int, text) to authenticated;

-- ---------- Security rules (row-level security) ----------
-- Everyone with a profile can read. Only management can add, change or delete.
do $$
declare t text;
begin
  foreach t in array array['profiles','rents','expenses','reserves','distributions','distribution_payments','app_settings']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "members read" on %I for select to authenticated using (is_member())', t);
    execute format('create policy "managers write" on %I for all to authenticated using (is_manager()) with check (is_manager())', t);
  end loop;
end $$;

-- A user can always read their own profile (needed right after login)
create policy "read own profile" on profiles for select to authenticated using (id = auth.uid());

-- Sign-up: a person may create their own profile (their name, role and beneficiary number).
-- The unique beneficiary_no stops two people from taking the same name.
create policy "sign up" on profiles for insert to authenticated with check (id = auth.uid());

-- =====================================================================
-- Beneficiary numbers (position in the list of 17, same order as NAMES in js/data.js):
--  1 Saadi     2 Amuran     3 Farida    4 Ndemeye   5 Abdul    6 Anura
--  7 Muhammad  8 Azah       9 Dadine   10 Dani     11 Papina  12 Afuwa
-- 13 Seleman  14 John      15 Sharmillah 16 Sulaiman 17 Ali
-- =====================================================================
