-- 0004: make signup survive profile provisioning.
--
-- Symptom this fixes: POST /auth/v1/signup returns
--   500 {"msg":"Database error saving new user"}
-- so no account is created and the user can never sign in. Any error raised by
-- the on_auth_user_created trigger aborts the whole auth.users insert.
--
-- The trigger now runs inside an exception block: if creating the profile fails
-- for any reason, the failure is logged as a warning and signup still succeeds.
-- The app upserts the profile row on first login, so nothing is lost.
--
-- Run this in Supabase → SQL Editor (safe to run more than once).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    insert into public.profiles (id, email, full_name, school, role, gender, phone, country)
    values (
      new.id,
      new.email,
      coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
      coalesce(new.raw_user_meta_data ->> 'school', ''),
      coalesce(new.raw_user_meta_data ->> 'role', ''),
      coalesce(new.raw_user_meta_data ->> 'gender', ''),
      coalesce(new.raw_user_meta_data ->> 'phone', ''),
      coalesce(new.raw_user_meta_data ->> 'country', '')
    )
    on conflict (id) do nothing;
  exception
    when others then
      -- Never block account creation because profile provisioning failed.
      raise warning 'handle_new_user skipped profile for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Sanity check: the function should now exist and be owned by a role that can
-- write public.profiles (usually postgres).
select p.proname as function_name,
       pg_get_userbyid(p.proowner) as owner
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'handle_new_user';
