-- Run ONCE in the Supabase SQL Editor.
-- Lets a manager set a new password for anyone (from the app: Manage → Reset a password).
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
