-- =====================================================================
-- Étape 6 : ventes de plusieurs articles, corrections avec une raison, rachats d'occasion,
-- dépôts, livres mis de côté, livres à racheter
-- À lancer après 05-catalogue.sql. Peut être relancé : rien n'est effacé.
-- =====================================================================

-- ---------- 1. Journal : plus d'informations sur chaque mouvement ----------
-- panier : articles vendus ensemble. stock_id : ligne d'où vient l'article, pour l'y remettre si on annule.
-- depot : nom de la personne à qui appartient l'article vendu ; depot_regle_le : quand elle a été payée.
alter table public.mouvements add column if not exists panier uuid;
alter table public.mouvements add column if not exists stock_id uuid;
alter table public.mouvements add column if not exists raison text
  check (raison in ('perdu', 'abime', 'vole', 'donne', 'rendu', 'erreur', 'inventaire', 'ecart', 'annulation'));
alter table public.mouvements add column if not exists depot text check (length(depot) <= 80);
alter table public.mouvements add column if not exists depot_regle_le timestamptz;
create index if not exists mouvements_panier on public.mouvements (panier) where panier is not null;

-- Un livre en dépôt a sa propre ligne de stock : il n'est pas à nous
insert into public.lieux (id, nom) values ('depot', 'En dépôt') on conflict (id) do nothing;
alter table public.stock_prive add column if not exists depot text check (length(depot) <= 80);

-- ---------- 2. Livres mis de côté, livres à racheter, rachats d'occasion ----------
create table if not exists public.reservations (
  id         uuid primary key default gen_random_uuid(),
  livre_id   uuid references public.livres (id),
  titre      text not null check (length(titre) between 1 and 400),
  prenom     text not null check (length(prenom) between 1 and 60),
  note       text check (length(note) <= 300),
  quantite   integer not null default 1 check (quantite between 1 and 99),
  cree_le    timestamptz not null default now(),
  prevenu_le timestamptz,
  fini_le    timestamptz,
  panier     uuid
);
create index if not exists reservations_livre on public.reservations (livre_id);

create table if not exists public.reassort (
  livre_id uuid primary key references public.livres (id),
  etat     text not null check (etat in ('voulu', 'commande', 'ignore')),
  quantite integer not null default 1 check (quantite between 1 and 999),
  maj_le   timestamptz not null default now()
);

create table if not exists public.rachats (
  id         uuid primary key default gen_random_uuid(),
  numero     bigint generated always as identity,
  livre_id   uuid not null references public.livres (id),
  stock_id   uuid,
  etat       text not null,
  quantite   integer not null check (quantite between 1 and 999),
  prix_achat integer check (prix_achat >= 0),
  prix_vente integer check (prix_vente >= 0),
  provenance text not null check (provenance in ('particulier', 'pro', 'don', 'depot', 'autre')),
  vendeur    text check (length(vendeur) <= 120),
  note       text check (length(note) <= 300),
  cree_le    timestamptz not null default now(),
  annule_le  timestamptz
);
create index if not exists rachats_livre on public.rachats (livre_id);

do $$
declare t text;
begin
  foreach t in array array['reservations', 'reassort', 'rachats'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('drop policy if exists equipe_lit on public.%I', t);
    execute format('drop policy if exists equipe_ajoute on public.%I', t);
    execute format('drop policy if exists equipe_change on public.%I', t);
    execute format('drop policy if exists equipe_retire on public.%I', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy equipe_lit on public.%I for select to authenticated using ((select public.est_equipe()))', t);
  end loop;
  foreach t in array array['reservations', 'reassort'] loop
    execute format('grant insert, update on public.%I to authenticated', t);
    execute format('create policy equipe_ajoute on public.%I for insert to authenticated with check ((select public.est_equipe()))', t);
    execute format('create policy equipe_change on public.%I for update to authenticated using ((select public.est_equipe())) with check ((select public.est_equipe()))', t);
  end loop;
  grant delete on public.reassort to authenticated;
  create policy equipe_retire on public.reassort for delete to authenticated using ((select public.est_equipe()));
end $$;

-- ---------- 3. Vendre : un ou plusieurs articles, tout passe ou rien ne bouge ----------
-- p_lignes : [{"stock": id, "livre": id, "etat": texte, "q": nombre, "prix": centimes ou null, "reservation": id ou null}]
-- Envoyer deux fois le même panier ne vend qu'une fois. p_force : vente déjà faite sans réseau ; elle est
-- notée même si le stock était faux, et l'écart est écrit dans le journal.
create or replace function public.vendre_panier(p_panier uuid, p_lignes jsonb, p_le timestamptz default null, p_force boolean default false)
returns integer language plpgsql security definer set search_path = '' as $$
declare x jsonb; s public.stock; q integer; n integer; prix integer; quand timestamptz; total integer := 0; dep text; achat integer;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_panier is null or jsonb_typeof(p_lignes) <> 'array' or jsonb_array_length(p_lignes) not between 1 and 200 then
    raise exception 'Vente vide ou trop longue'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_panier::text, 0));
  if exists (select 1 from public.mouvements where panier = p_panier) then return 0; end if;
  quand := case when p_le > now() - interval '60 days' and p_le < now() then p_le else now() end;
  for x in select * from jsonb_array_elements(p_lignes) loop
    q := (x->>'q')::integer;
    if q is null or q < 1 or q > 999 then raise exception 'Quantité non valide'; end if;
    select * into s from public.stock where id = (x->>'stock')::uuid for update;
    if not found and p_force then
      select * into s from public.stock where livre_id = (x->>'livre')::uuid and etat = x->>'etat' order by quantite desc limit 1 for update;
    end if;
    if not found then raise exception 'Cet article n''est plus dans le stock. Retire-le de la vente et recommence.'; end if;
    n := least(q, s.quantite);
    if n < q and not p_force then
      raise exception 'Il n''y a plus assez d''exemplaires de « % ».', (select titre from public.livres where id = s.livre_id); end if;
    prix := case when jsonb_typeof(x->'prix') = 'number' then (x->>'prix')::integer else s.prix_vente end;
    if prix < 0 then raise exception 'Prix non valide'; end if;
    select p.prix_achat, p.depot into achat, dep from public.stock_prive p where p.stock_id = s.id;
    update public.stock set quantite = quantite - n, modifie_le = now() where id = s.id;
    if n < q then
      insert into public.mouvements (livre_id, lieu, etat, delta, motif, raison, stock_id, prix_vente, prix_achat, cree_le)
      values (s.livre_id, s.lieu, s.etat, q - n, 'correction', 'ecart', s.id, s.prix_vente, achat, quand); end if;
    insert into public.mouvements (livre_id, lieu, etat, delta, motif, prix_vente, prix_achat, panier, stock_id, depot, cree_le)
    values (s.livre_id, s.lieu, s.etat, -q, 'vente', prix, achat, p_panier, s.id, dep, quand);
    if jsonb_typeof(x->'reservation') = 'string' then
      update public.reservations set fini_le = now(), panier = p_panier where id = (x->>'reservation')::uuid and fini_le is null; end if;
    achat := null; dep := null; total := total + q;
  end loop;
  return total;
end $$;

create or replace function public.vendre(p_stock uuid, p_quantite integer default 1)
returns bigint language plpgsql security definer set search_path = '' as $$
declare s public.stock; v bigint;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_quantite is null or p_quantite < 1 then raise exception 'Quantité non valide'; end if;
  update public.stock set quantite = quantite - p_quantite, modifie_le = now()
  where id = p_stock returning * into s;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif, prix_vente, prix_achat, stock_id, depot)
  values (s.livre_id, s.lieu, s.etat, -p_quantite, 'vente', s.prix_vente,
          (select prix_achat from public.stock_prive where stock_id = s.id), s.id,
          (select depot from public.stock_prive where stock_id = s.id)) returning id into v;
  return v;
end $$;

-- Annule une vente : elle reste dans le journal, marquée annulée. L'article revient dans la ligne de stock
-- d'où il venait, même si son prix a été corrigé ou remisé depuis.
create or replace function public.annuler_vente(p_vente bigint, p_remettre boolean default true)
returns boolean language plpgsql security definer set search_path = '' as $$
declare m public.mouvements;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.mouvements set annulee_le = now()
  where id = p_vente and motif = 'vente' and annulee_le is null returning * into m;
  if not found then return false; end if;
  if p_remettre then
    update public.stock set quantite = quantite - m.delta, modifie_le = now() where id = m.stock_id;
    if not found then
      insert into public.stock as t (livre_id, lieu, etat, quantite, prix_vente)
      values (m.livre_id, m.lieu, m.etat, -m.delta, m.prix_vente)
      on conflict (livre_id, lieu, etat, prix_vente)
      do update set quantite = t.quantite + excluded.quantite, modifie_le = now();
    end if;
    insert into public.mouvements (livre_id, lieu, etat, delta, motif, raison, prix_vente, prix_achat, stock_id)
    values (m.livre_id, m.lieu, m.etat, -m.delta, 'correction', 'annulation', m.prix_vente, m.prix_achat, m.stock_id);
  end if;
  return true;
end $$;

-- Annule tous les articles d'une vente ; les livres mis de côté le redeviennent
create or replace function public.annuler_panier(p_panier uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare v bigint; n integer := 0;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  for v in select id from public.mouvements where panier = p_panier and motif = 'vente' and annulee_le is null order by id loop
    if public.annuler_vente(v, true) then n := n + 1; end if; end loop;
  update public.reservations set fini_le = null, panier = null where panier = p_panier;
  return n;
end $$;

-- ---------- 4. Corriger une quantité, en disant pourquoi ----------
create or replace function public.corriger_stock(p_stock uuid, p_delta integer, p_raison text)
returns integer language plpgsql security definer set search_path = '' as $$
declare s public.stock;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_delta is null or p_delta = 0 or abs(p_delta) > 999 then raise exception 'Quantité non valide'; end if;
  if p_raison is null then raise exception 'Choisis une raison'; end if;
  update public.stock set quantite = quantite + p_delta, modifie_le = now() where id = p_stock returning * into s;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif, raison, prix_vente, prix_achat, stock_id)
  values (s.livre_id, s.lieu, s.etat, p_delta, 'correction', p_raison, s.prix_vente,
          (select prix_achat from public.stock_prive where stock_id = s.id), s.id);
  return s.quantite;
end $$;

-- ---------- 5. Racheter un livre d'occasion, ou le prendre en dépôt ----------
-- Le prix d'achat gardé est la moyenne des exemplaires identiques. Un livre en dépôt a sa propre ligne.
create or replace function public.racheter(p_livre uuid, p_etat text, p_quantite integer, p_prix_vente integer, p_prix_achat integer,
                                           p_provenance text, p_vendeur text default null, p_note text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare s public.stock; a public.stock_prive; r uuid; ou text := case when p_provenance = 'depot' then 'depot' else 'van' end;
        qui text := nullif(btrim(p_vendeur), ''); avant integer;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_quantite is null or p_quantite not between 1 and 999 then raise exception 'Quantité non valide'; end if;
  if p_provenance = 'depot' and qui is null then raise exception 'Écris le nom de la personne qui dépose le livre'; end if;
  select * into s from public.stock where livre_id = p_livre and lieu = ou and etat = p_etat and prix_vente is not distinct from p_prix_vente for update;
  avant := coalesce(s.quantite, 0);
  if s.id is not null then
    select * into a from public.stock_prive where stock_id = s.id;
    if ou = 'depot' and avant > 0 and a.depot is distinct from qui then
      raise exception 'Ce livre, dans cet état et à ce prix, est déjà en dépôt pour %. Change un peu le prix pour les séparer.', coalesce(a.depot, 'quelqu''un d''autre'); end if;
    update public.stock set quantite = quantite + p_quantite, modifie_le = now() where id = s.id;
  else
    insert into public.stock (livre_id, lieu, etat, quantite, prix_vente) values (p_livre, ou, p_etat, p_quantite, p_prix_vente) returning * into s;
  end if;
  insert into public.stock_prive (stock_id, prix_achat, depot) values (s.id, p_prix_achat, case when ou = 'depot' then qui end)
  on conflict (stock_id) do update set depot = excluded.depot, prix_achat = case
    when excluded.prix_achat is null then public.stock_prive.prix_achat
    when avant = 0 or public.stock_prive.prix_achat is null then excluded.prix_achat
    else round((public.stock_prive.prix_achat::numeric * avant + excluded.prix_achat::numeric * p_quantite) / (avant + p_quantite)) end;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif, prix_vente, prix_achat, stock_id)
  values (p_livre, ou, p_etat, p_quantite, 'entree', p_prix_vente, p_prix_achat, s.id);
  insert into public.rachats (livre_id, stock_id, etat, quantite, prix_achat, prix_vente, provenance, vendeur, note)
  values (p_livre, s.id, p_etat, p_quantite, p_prix_achat, p_prix_vente, p_provenance, qui, nullif(btrim(p_note), '')) returning id into r;
  return r;
end $$;

-- Annule un rachat fait par erreur : il reste dans le registre, marqué annulé
create or replace function public.annuler_rachat(p_rachat uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare r public.rachats;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.rachats set annule_le = now() where id = p_rachat and annule_le is null returning * into r;
  if not found then return false; end if;
  -- La ligne a pu être réunie avec une autre depuis : on prend alors celle du même livre dans le même état
  if not exists (select 1 from public.stock where id = r.stock_id) then
    select id into r.stock_id from public.stock where livre_id = r.livre_id and etat = r.etat and quantite >= r.quantite
    order by (lieu = 'depot') = (r.provenance = 'depot') desc, quantite desc limit 1; end if;
  perform public.corriger_stock(r.stock_id, -r.quantite, 'annulation');
  return true;
end $$;

-- Changer le prix ou l'état d'une ligne (remplace la fonction de 02) : si une ligne identique existe, les deux se
-- réunissent, et les ventes et rachats passés suivent. Jamais entre les livres de deux personnes différentes.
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
    if s.lieu = 'depot' and s.quantite > 0 and exists (select 1 from public.stock where id = d and quantite > 0)
       and (select depot from public.stock_prive where stock_id = s.id) is distinct from (select depot from public.stock_prive where stock_id = d) then
      raise exception 'Quelqu''un d''autre a déposé ce livre au même prix. Change un peu le prix pour les séparer.'; end if;
    update public.stock_prive set depot = (select depot from public.stock_prive where stock_id = s.id)
    where stock_id = d and s.lieu = 'depot' and s.quantite > 0;
    update public.stock set quantite = quantite + s.quantite, modifie_le = now() where id = d;
    update public.mouvements set stock_id = d where stock_id = s.id;
    update public.rachats set stock_id = d where stock_id = s.id;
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

-- Dépôts : note que les ventes d'une personne lui ont été payées
create or replace function public.regler_depot(p_depot text)
returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.mouvements set depot_regle_le = now()
  where depot = p_depot and motif = 'vente' and annulee_le is null and depot_regle_le is null;
  get diagnostics n = row_count; return n;
end $$;

-- Droit inutile : vider d'un coup la mémoire du catalogue
revoke truncate, references, trigger on public.catalogue_cache from authenticated;

do $$
declare f text;
begin
  foreach f in array array['vendre_panier(uuid, jsonb, timestamptz, boolean)', 'annuler_panier(uuid)', 'corriger_stock(uuid, integer, text)',
      'racheter(uuid, text, integer, integer, integer, text, text, text)', 'annuler_rachat(uuid)', 'regler_depot(text)',
      'modifier_ligne(uuid, text, integer, integer)', 'vendre(uuid, integer)', 'annuler_vente(bigint, boolean)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['reservations', 'reassort'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = f) then
      execute format('alter publication supabase_realtime add table public.%I', f); end if;
  end loop;
end $$;
