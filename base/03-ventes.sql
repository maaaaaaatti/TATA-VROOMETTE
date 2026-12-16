-- =====================================================================
-- TATA VROOMETTE, étape 3 : historique des ventes et couvertures
-- À lancer après 02-stock-et-vans.sql. Peut être relancé : rien n'est effacé.
-- =====================================================================

-- Le prix est copié au moment de la vente : changer le prix d'un livre ne change pas les ventes passées.
alter table public.mouvements add column if not exists prix_vente integer check (prix_vente >= 0);
alter table public.mouvements add column if not exists prix_achat integer check (prix_achat >= 0);
alter table public.mouvements add column if not exists annulee_le timestamptz;
create index if not exists mouvements_ventes on public.mouvements (id desc) where motif = 'vente';
alter table public.livres add column if not exists couverture text check (couverture ~ '^https://');

create or replace function public.ajuster_stock(p_stock uuid, p_delta integer, p_motif text)
returns integer language plpgsql security definer set search_path = '' as $$
declare s public.stock;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.stock set quantite = quantite + p_delta, modifie_le = now()
  where id = p_stock returning * into s;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif, prix_vente, prix_achat)
  values (s.livre_id, s.lieu, s.etat, p_delta, p_motif, s.prix_vente,
          (select prix_achat from public.stock_prive where stock_id = s.id));
  return s.quantite;
end $$;

-- Vend des exemplaires et renvoie le numéro de la vente
create or replace function public.vendre(p_stock uuid, p_quantite integer default 1)
returns bigint language plpgsql security definer set search_path = '' as $$
declare s public.stock; v bigint;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_quantite is null or p_quantite < 1 then raise exception 'Quantité non valide'; end if;
  update public.stock set quantite = quantite - p_quantite, modifie_le = now()
  where id = p_stock returning * into s;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif, prix_vente, prix_achat)
  values (s.livre_id, s.lieu, s.etat, -p_quantite, 'vente', s.prix_vente,
          (select prix_achat from public.stock_prive where stock_id = s.id)) returning id into v;
  return v;
end $$;

-- Annule une vente : elle reste dans le journal, marquée annulée. Le livre revient en stock si demandé.
create or replace function public.annuler_vente(p_vente bigint, p_remettre boolean default true)
returns boolean language plpgsql security definer set search_path = '' as $$
declare m public.mouvements;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.mouvements set annulee_le = now()
  where id = p_vente and motif = 'vente' and annulee_le is null returning * into m;
  if not found then return false; end if;
  if p_remettre then
    insert into public.stock as t (livre_id, lieu, etat, quantite, prix_vente)
    values (m.livre_id, m.lieu, m.etat, -m.delta, m.prix_vente)
    on conflict (livre_id, lieu, etat, prix_vente)
    do update set quantite = t.quantite + excluded.quantite, modifie_le = now();
    insert into public.mouvements (livre_id, lieu, etat, delta, motif, prix_vente, prix_achat)
    values (m.livre_id, m.lieu, m.etat, -m.delta, 'correction', m.prix_vente, m.prix_achat);
  end if;
  return true;
end $$;

-- Corrige le prix réellement encaissé, ou complète une vente enregistrée sans prix
create or replace function public.corriger_vente(p_vente bigint, p_prix_vente integer, p_prix_achat integer)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.mouvements set prix_vente = p_prix_vente, prix_achat = p_prix_achat
  where id = p_vente and motif = 'vente';
  return found;
end $$;

revoke execute on function public.vendre(uuid, integer) from public, anon;
revoke execute on function public.annuler_vente(bigint, boolean) from public, anon;
revoke execute on function public.corriger_vente(bigint, integer, integer) from public, anon;
grant execute on function public.vendre(uuid, integer) to authenticated;
grant execute on function public.annuler_vente(bigint, boolean) to authenticated;
grant execute on function public.corriger_vente(bigint, integer, integer) to authenticated;
