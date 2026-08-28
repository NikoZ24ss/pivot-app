-- Allows a party's host to edit it after publishing (team/opponent/time via
-- watch_parties, venue details via venues, the perk via perks). Table names,
-- FK columns (host_id, venue_id, watch_party_id) and RLS-enabled status are
-- assumed from src/hooks/use-create-watch-party.ts and
-- use-watch-party-detail.ts; this project has no prior migrations to verify
-- against, so run this in the Supabase SQL editor against the actual schema
-- before relying on it, and adjust names if they don't match.
--
-- DROP + CREATE (rather than CREATE POLICY IF NOT EXISTS, unsupported before
-- Postgres 16) makes this safe to re-run.

drop policy if exists "watch_parties_update_host" on public.watch_parties;
create policy "watch_parties_update_host"
  on public.watch_parties
  for update
  to authenticated
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

drop policy if exists "venues_update_host" on public.venues;
create policy "venues_update_host"
  on public.venues
  for update
  to authenticated
  using (
    exists (
      select 1 from public.watch_parties
      where watch_parties.venue_id = venues.id
        and watch_parties.host_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.watch_parties
      where watch_parties.venue_id = venues.id
        and watch_parties.host_id = auth.uid()
    )
  );

drop policy if exists "perks_update_host" on public.perks;
create policy "perks_update_host"
  on public.perks
  for update
  to authenticated
  using (
    exists (
      select 1 from public.watch_parties
      where watch_parties.id = perks.watch_party_id
        and watch_parties.host_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.watch_parties
      where watch_parties.id = perks.watch_party_id
        and watch_parties.host_id = auth.uid()
    )
  );

drop policy if exists "perks_delete_host" on public.perks;
create policy "perks_delete_host"
  on public.perks
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.watch_parties
      where watch_parties.id = perks.watch_party_id
        and watch_parties.host_id = auth.uid()
    )
  );
