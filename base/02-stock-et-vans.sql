-- =====================================================================
-- TATA VROOMETTE, étape 2 : styles, entrées de stock, copies de vans
-- À lancer après 01-creation.sql. Peut être relancé : rien n'est effacé.
-- =====================================================================

-- ---------- 1. Livres : styles libres, identifiant BnF, retrait du catalogue ----------
-- Un livre n'est jamais effacé : il est « retiré », et le journal des ventes reste complet.
alter table public.livres add column if not exists styles text[] not null default '{}';
alter table public.livres add column if not exists ark text;
alter table public.livres add column if not exists retire boolean not null default false;

-- ---------- 2. Entrée de livres : crée la ligne de stock ou complète celle qui existe ----------
create or replace function public.entrer_stock(p_livre uuid, p_lieu text, p_etat text, p_quantite integer,
                                               p_prix_vente integer default null, p_prix_achat integer default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_quantite is null or p_quantite < 1 then raise exception 'Quantité non valide'; end if;
  insert into public.stock as t (livre_id, lieu, etat, quantite, prix_vente)
  values (p_livre, p_lieu, p_etat, p_quantite, p_prix_vente)
  on conflict (livre_id, lieu, etat, prix_vente)
  do update set quantite = t.quantite + excluded.quantite, modifie_le = now()
  returning t.id into s;
  if p_prix_achat is not null then
    insert into public.stock_prive (stock_id, prix_achat) values (s, p_prix_achat)
    on conflict (stock_id) do update set prix_achat = excluded.prix_achat;
  end if;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif)
  values (p_livre, p_lieu, p_etat, p_quantite, 'entree');
  return s;
end $$;

-- ---------- 3. Changer l'état ou le prix d'une ligne (regroupe les lignes devenues identiques) ----------
create or replace function public.modifier_ligne(p_stock uuid, p_etat text, p_prix_vente integer, p_prix_achat integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare s public.stock; d uuid;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  select * into s from public.stock where id = p_stock for update;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  select id into d from public.stock
  where livre_id = s.livre_id and lieu = s.lieu and etat = p_etat
    and prix_vente is not distinct from p_prix_vente and id <> s.id for update;
  if d is null then
    d := s.id;
    update public.stock set etat = p_etat, prix_vente = p_prix_vente, modifie_le = now() where id = d;
  else
    update public.stock set quantite = quantite + s.quantite, modifie_le = now() where id = d;
    delete from public.stock where id = s.id;
  end if;
  insert into public.stock_prive (stock_id, prix_achat) values (d, p_prix_achat)
  on conflict (stock_id) do update set prix_achat = excluded.prix_achat;
  if p_etat <> s.etat and s.quantite > 0 then
    insert into public.mouvements (livre_id, lieu, etat, delta, motif) values
      (s.livre_id, s.lieu, s.etat, -s.quantite, 'correction'),
      (s.livre_id, s.lieu, p_etat,  s.quantite, 'correction');
  end if;
  return d;
end $$;

-- ---------- 4. Vans : restaurer, copier ou vider, en gardant toujours la version remplacée ----------
create or replace function public.remplacer_van(p_van integer, p_nom text, p_plan jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  insert into public.vans_historique (van_id, nom, plan, version)
  select id, nom, plan, version from public.vans where id = p_van and plan is not null;
  update public.vans set nom = p_nom, plan = p_plan where id = p_van returning version into v;
  if not found then raise exception 'Van introuvable'; end if;
  return v;
end $$;

-- ---------- 5. Droits et temps réel ----------
revoke execute on function public.entrer_stock(uuid, text, text, integer, integer, integer) from public, anon;
revoke execute on function public.modifier_ligne(uuid, text, integer, integer) from public, anon;
revoke execute on function public.remplacer_van(integer, text, jsonb) from public, anon;
grant execute on function public.entrer_stock(uuid, text, text, integer, integer, integer) to authenticated;
grant execute on function public.modifier_ligne(uuid, text, integer, integer) to authenticated;
grant execute on function public.remplacer_van(integer, text, jsonb) to authenticated;

do $$ begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'editeurs') then
    alter publication supabase_realtime add table public.editeurs;
  end if;
end $$;
