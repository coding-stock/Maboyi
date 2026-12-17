-- =====================================================================
-- MABOYI FAMILY: update 1
-- Run this whole file ONCE in Supabase: SQL Editor → New query → Run
-- (after schema.sql, signup.sql and reset-password.sql have been run)
--
-- What it does:
--   1. Expense categories: only the new list is accepted
--   2. Corrections: 30-minute free-fix window, then a reason is required,
--      records are voided instead of deleted, and changes go to a hidden audit log
--   3. Payments: managers can only mark "sent"; only the beneficiary can confirm
--   4. Each person's share of a distribution is stored (no rounding differences)
--   5. Only beneficiary 17 (Ali) can reset passwords, and every reset is logged
--   6. Managers can no longer edit profile rows (roles are changed in the SQL editor)
-- =====================================================================


-- ---------- 1. Expense categories ----------
update expenses set category = 'Debt tax'   where is_tax;
update expenses set category = 'Legal fees' where category = 'Legal';

alter table expenses alter column category drop default;

-- "not valid": old rows that don't fit are left alone (see the check query at the bottom),
-- but every new or corrected row must use one of these categories.
alter table expenses add constraint expenses_category_check
  check (category in ('Income tax', 'Property tax', 'Trading tax', 'Patante', 'Debt tax',
                      'Legal fees', 'EBM', 'Bank charges', 'Repairs')) not valid;


-- ---------- 2. Audit log (hidden from the lists, readable by members) ----------
create table audit_log (
  id         uuid primary key default gen_random_uuid(),
  at         timestamptz not null default now(),
  actor      uuid,                    -- who did it (auth user id)
  table_name text not null,
  record_id  uuid,
  action     text not null,           -- correct | void | sent | unsent | confirmed | reset_password
  reason     text,
  old_data   jsonb,
  new_data   jsonb
);

alter table audit_log enable row level security;
create policy "members read" on audit_log for select to authenticated using (is_member());
-- No insert / update / delete policies and no privileges: only the database triggers below write to it.
revoke all on audit_log from anon, authenticated;
grant select on audit_log to authenticated;


-- ---------- 2b. Extra columns on rent, expense and distribution records ----------
do $$
declare t text;
begin
  foreach t in array array['rents', 'expenses', 'distributions']
  loop
    execute format('alter table %I add column if not exists created_by    uuid default auth.uid()', t);
    execute format('alter table %I add column if not exists corrected     boolean not null default false', t);
    execute format('alter table %I add column if not exists corrected_at  timestamptz', t);
    execute format('alter table %I add column if not exists voided        boolean not null default false', t);
    execute format('alter table %I add column if not exists voided_at     timestamptz', t);
    execute format('alter table %I add column if not exists voided_by     uuid', t);
    execute format('alter table %I add column if not exists void_reason   text', t);
    execute format('alter table %I add column if not exists change_reason text', t);   -- filled by the app when correcting or voiding; emptied by the trigger
  end loop;
end $$;

-- New rows: the database stamps who and when (the app cannot fake it)
create function stamp_new() returns trigger
language plpgsql as
$$
begin
  new.created_by    := auth.uid();
  new.created_at    := now();
  new.corrected     := false;
  new.corrected_at  := null;
  new.voided        := false;
  new.voided_at     := null;
  new.voided_by     := null;
  new.void_reason   := null;
  new.change_reason := null;
  return new;
end;
$$;

-- The rules for changing or deleting a record
--   * The person who recorded it can edit or delete it freely for 30 minutes. Nothing is logged.
--   * After that it cannot be deleted. It can be corrected or voided, but only with a reason,
--     and the old values are saved in the audit log.
--   * Voided records are frozen. A distribution can only be voided, and only while no payment is marked sent.
create function guard_change() returns trigger
language plpgsql security definer set search_path = public as
$$
declare
  in_window boolean;
begin
  in_window := old.created_by is not null
               and old.created_by = auth.uid()
               and now() - old.created_at <= interval '30 minutes';

  if tg_table_name = 'distributions' then
    if exists (select 1 from distribution_payments where distribution_id = old.id and sent) then
      raise exception 'Some payments are already marked as sent, so this distribution cannot be changed.';
    end if;
  end if;

  if tg_op = 'DELETE' then
    if in_window then
      return old;
    end if;
    raise exception 'The 30-minute window has passed. Void the record instead, with a reason.';
  end if;

  -- UPDATE
  if old.voided then
    raise exception 'This record is voided and cannot be changed.';
  end if;

  if tg_table_name = 'distributions' then
    if new.total is distinct from old.total
       or new.date  is distinct from old.date
       or new.descr is distinct from old.descr then
      raise exception 'A distribution cannot be edited. Void it and create a new one.';
    end if;
  end if;

  -- these fields are not for the app to set
  new.created_by   := old.created_by;
  new.created_at   := old.created_at;
  new.corrected    := old.corrected;
  new.corrected_at := old.corrected_at;
  new.voided_at    := old.voided_at;
  new.voided_by    := old.voided_by;
  new.void_reason  := old.void_reason;

  if in_window and not new.voided then
    new.change_reason := null;
    return new;
  end if;

  if coalesce(trim(new.change_reason), '') = '' then
    raise exception 'A reason is required.';
  end if;

  insert into audit_log (actor, table_name, record_id, action, reason, old_data, new_data)
  values (auth.uid(), tg_table_name, old.id,
          case when new.voided then 'void' else 'correct' end,
          trim(new.change_reason),
          to_jsonb(old) - 'change_reason',
          to_jsonb(new) - 'change_reason');

  if new.voided then
    new.voided_at   := now();
    new.voided_by   := auth.uid();
    new.void_reason := trim(new.change_reason);
  else
    new.corrected    := true;
    new.corrected_at := now();
  end if;

  new.change_reason := null;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['rents', 'expenses', 'distributions']
  loop
    execute format('create trigger %I before insert on %I for each row execute function stamp_new()', t || '_stamp', t);
    execute format('create trigger %I before update or delete on %I for each row execute function guard_change()', t || '_guard', t);
  end loop;
end $$;


-- ---------- 3. Payments: managers mark "sent", only the beneficiary confirms ----------
revoke insert, update, delete on distribution_payments from anon, authenticated;
grant update (sent) on distribution_payments to authenticated;   -- managers (by policy) can change this one column

create function guard_payment() returns trigger
language plpgsql as
$$
begin
  if old.confirmed and not new.sent then
    raise exception 'This payment is already confirmed by the beneficiary.';
  end if;
  return new;
end;
$$;

create trigger payments_guard before update on distribution_payments
for each row execute function guard_payment();

create function log_payment() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if new.sent is distinct from old.sent then
    insert into audit_log (actor, table_name, record_id, action, new_data)
    values (auth.uid(), 'distribution_payments', new.distribution_id,
            case when new.sent then 'sent' else 'unsent' end,
            jsonb_build_object('beneficiary_no', new.beneficiary_no));
  end if;
  if new.confirmed is distinct from old.confirmed then
    insert into audit_log (actor, table_name, record_id, action, new_data)
    values (auth.uid(), 'distribution_payments', new.distribution_id, 'confirmed',
            jsonb_build_object('beneficiary_no', new.beneficiary_no));
  end if;
  return null;
end;
$$;

create trigger payments_log after update on distribution_payments
for each row execute function log_payment();

-- Confirming still works only for your own payment, only once it is sent, and not on a voided distribution
create or replace function confirm_payment(p_distribution uuid) returns void
language plpgsql security definer set search_path = public as
$$
begin
  update distribution_payments
     set confirmed = true
   where distribution_id = p_distribution
     and sent
     and not (select voided from distributions where id = p_distribution)
     and beneficiary_no = (select beneficiary_no from profiles where id = auth.uid());
  if not found then
    raise exception 'Nothing to confirm';
  end if;
end;
$$;

revoke execute on function confirm_payment(uuid) from public, anon;
grant  execute on function confirm_payment(uuid) to authenticated;


-- ---------- 4. Each person's share is stored ----------
-- The total must be a whole number of RWF. It is split into 17 whole amounts;
-- any leftover francs go to the first beneficiaries (1 RWF each), so the 17 always add up to the total.
alter table distributions add constraint distributions_total_whole check (total = trunc(total)) not valid;

alter table distribution_payments add column if not exists amount numeric;

update distribution_payments p
   set amount = floor(d.total / 17)
                + case when p.beneficiary_no <= (d.total - floor(d.total / 17) * 17) then 1 else 0 end
  from distributions d
 where d.id = p.distribution_id and p.amount is null;

alter table distribution_payments alter column amount set not null;

create or replace function create_payments() returns trigger
language plpgsql security definer set search_path = public as
$$
declare
  base  numeric := floor(new.total / 17);
  extra int     := (new.total - floor(new.total / 17) * 17)::int;
begin
  insert into distribution_payments (distribution_id, beneficiary_no, amount)
  select new.id, g, base + case when g <= extra then 1 else 0 end
  from generate_series(1, 17) g;
  return new;
end;
$$;


-- ---------- 5. Only beneficiary 17 (Ali) can reset passwords, and it is logged ----------
create function is_password_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'mgt' and beneficiary_no = 17) $$;

create or replace function reset_password(p_no int, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as
$$
declare
  target uuid;
begin
  if not is_password_admin() then
    raise exception 'Only the password administrator can do this';
  end if;
  if p_password is null or length(p_password) < 6 then
    raise exception 'Password must be at least 6 characters';
  end if;

  select id into target from profiles where beneficiary_no = p_no;
  if target is null then
    raise exception 'This person has not signed up yet';
  end if;

  update auth.users
     set encrypted_password = crypt(p_password, gen_salt('bf')),
         updated_at = now()
   where id = target;

  insert into audit_log (actor, table_name, record_id, action, new_data)
  values (auth.uid(), 'auth.users', target, 'reset_password', jsonb_build_object('beneficiary_no', p_no));
end;
$$;

revoke execute on function reset_password(int, text) from public, anon;
grant  execute on function reset_password(int, text) to authenticated;


-- ---------- 6. Profiles: nobody can edit or delete them from the app ----------
-- (Roles are changed in the SQL editor: update profiles set role = 'mgt' where name = 'Saadi';)
drop policy if exists "managers write" on profiles;


-- =====================================================================
-- Afterwards, check for old expenses whose category is not in the new list.
-- Run this on its own; each row it returns needs a category chosen when you next edit it:
--
--   select id, date, amount, category, descr from expenses
--   where category not in ('Income tax','Property tax','Trading tax','Patante','Debt tax',
--                          'Legal fees','EBM','Bank charges','Repairs');
-- =====================================================================
