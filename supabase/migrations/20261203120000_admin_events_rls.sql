-- Admin area: logged-in users can create and update events.
-- Requires public signups to be disabled (docs/supabase-disable-signups.md).
-- Read access is unchanged: events are already readable by anon and authenticated (all rows).
-- anon stays read-only.

grant insert, update on public.events to authenticated;

create policy "Admin insert events" on public.events for insert to authenticated with check (true);
create policy "Admin update events" on public.events for update to authenticated using (true) with check (true);
