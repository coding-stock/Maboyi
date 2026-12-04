-- Run ONCE in the Supabase SQL Editor.
-- Beneficiary numbers now run 1..17 (Saadi = 1 ... Ali = 17) instead of 0..16.

-- 1) Allow the new range
alter table profiles drop constraint if exists profiles_beneficiary_no_check;
alter table distribution_payments drop constraint if exists distribution_payments_beneficiary_no_check;

-- 2) Move any existing rows up by one (in two steps so the unique keys never collide)
update profiles set beneficiary_no = -(beneficiary_no + 1) where beneficiary_no between 0 and 16;
update profiles set beneficiary_no = -beneficiary_no where beneficiary_no < 0;

update distribution_payments set beneficiary_no = -(beneficiary_no + 1) where beneficiary_no between 0 and 16;
update distribution_payments set beneficiary_no = -beneficiary_no where beneficiary_no < 0;

-- 3) Enforce the new range
alter table profiles add constraint profiles_beneficiary_no_check check (beneficiary_no between 1 and 17);
alter table distribution_payments add constraint distribution_payments_beneficiary_no_check check (beneficiary_no between 1 and 17);

-- 4) New distributions get payment rows 1..17
create or replace function create_payments() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  insert into distribution_payments (distribution_id, beneficiary_no)
  select new.id, g from generate_series(1, 17) g;
  return new;
end;
$$;
