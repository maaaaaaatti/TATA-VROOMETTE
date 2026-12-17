-- =====================================================================
-- Étape 5 : mémoire des recherches BnF et couvertures rangées chez nous
-- À lancer après 04-produits.sql. Peut être relancé : rien n'est effacé.
-- =====================================================================
-- Une recherche déjà faite par l'équipe n'est plus redemandée à la BnF
create table if not exists public.catalogue_cache (
  cle text primary key check (length(cle) < 600),
  reponse text not null check (length(reponse) < 1000000),
  cree_le timestamptz not null default now()
);
alter table public.catalogue_cache enable row level security;
drop policy if exists catalogue_equipe on public.catalogue_cache;
create policy catalogue_equipe on public.catalogue_cache for all to authenticated
  using ((select public.est_equipe())) with check ((select public.est_equipe()));
revoke all on public.catalogue_cache from anon;
grant select, insert, update on public.catalogue_cache to authenticated;

-- Couvertures : visibles par tous, ajoutées par l'équipe, petites images JPEG seulement
do $$ begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('couvertures', 'couvertures', true, 300000, array['image/jpeg']) on conflict (id) do nothing;
    drop policy if exists couvertures_lire on storage.objects;
    drop policy if exists couvertures_ajouter on storage.objects;
    drop policy if exists couvertures_changer on storage.objects;
    create policy couvertures_lire on storage.objects for select to authenticated using (bucket_id = 'couvertures' and (select public.est_equipe()));
    create policy couvertures_ajouter on storage.objects for insert to authenticated with check (bucket_id = 'couvertures' and (select public.est_equipe()));
    create policy couvertures_changer on storage.objects for update to authenticated using (bucket_id = 'couvertures' and (select public.est_equipe())) with check (bucket_id = 'couvertures' and (select public.est_equipe()));
  end if;
end $$;
