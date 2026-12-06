-- Move the role helper functions out of the API-exposed public schema, so
-- they can't be called over REST. Policies are recreated to use them.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()))
$$;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()) and role = 'admin')
$$;
revoke execute on function private.is_staff(), private.is_admin() from public, anon;
grant execute on function private.is_staff(), private.is_admin() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['players','matches','tournaments','media'] loop
    execute format('drop policy "Staff can insert" on public.%I', t);
    execute format('drop policy "Staff can update" on public.%I', t);
    execute format('drop policy "Staff can delete" on public.%I', t);
    execute format('create policy "Staff can insert" on public.%I for insert to authenticated with check ((select private.is_staff()))', t);
    execute format('create policy "Staff can update" on public.%I for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()))', t);
    execute format('create policy "Staff can delete" on public.%I for delete to authenticated using ((select private.is_staff()))', t);
  end loop;
end $$;

drop policy "Staff read own row, admins read all" on public.staff;
drop policy "Admins update staff" on public.staff;
drop policy "Admins delete staff" on public.staff;
create policy "Staff read own row, admins read all" on public.staff for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "Admins update staff" on public.staff for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete staff" on public.staff for delete to authenticated
  using ((select private.is_admin()));

drop policy "Staff upload media" on storage.objects;
drop policy "Staff update media" on storage.objects;
drop policy "Staff delete media" on storage.objects;
create policy "Staff upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select private.is_staff()));
create policy "Staff update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select private.is_staff()));
create policy "Staff delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select private.is_staff()));

drop function public.staff_role();
drop function public.is_staff();
drop function public.is_admin();
