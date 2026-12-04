-- Run this ONCE if you already ran the first schema.sql.
-- It lets a person create their own profile when they sign up.
create policy "sign up" on profiles for insert to authenticated with check (id = auth.uid());
