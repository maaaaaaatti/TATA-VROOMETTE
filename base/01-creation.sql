-- =====================================================================
-- TATA VROOMETTE : création de la base Supabase
--
-- AVANT de lancer ce script : crée le compte d'équipe
--   (Authentication > Users > Add user, case « Auto Confirm User » cochée).
-- ENSUITE : SQL Editor > colle tout ce fichier > Run.
--
-- Le script peut être relancé : il n'efface ni vans, ni livres, ni stock.
-- Dimensions en millimètres, poids en grammes, prix en centimes.
-- =====================================================================

begin;

-- ---------- 1. Équipe : les seuls comptes qui peuvent modifier ----------
create table if not exists public.equipe (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Au premier lancement seulement, le compte déjà créé devient membre.
insert into public.equipe (user_id)
select id from auth.users
where not exists (select 1 from public.equipe);

create or replace function public.est_equipe() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.equipe where user_id = (select auth.uid()));
$$;

-- ---------- 2. Les 10 vans ----------
create table if not exists public.vans (
  id          smallint primary key check (id between 1 and 10),
  nom         text not null check (char_length(nom) between 1 and 40),
  plan        jsonb,                       -- null = emplacement encore vide
  version     integer not null default 1,  -- évite d'écraser le travail d'un collègue
  modifie_le  timestamptz not null default now(),
  check (plan is null or pg_column_size(plan) < 500000)
);

insert into public.vans (id, nom)
select n, 'Van ' || n from generate_series(1, 10) n
on conflict (id) do nothing;

create table if not exists public.vans_historique (
  id       bigint generated always as identity primary key,
  van_id   smallint not null references public.vans (id),
  nom      text not null,
  plan     jsonb,
  version  integer not null,
  cree_le  timestamptz not null default now()
);
create index if not exists vans_historique_van on public.vans_historique (van_id, cree_le desc);

-- À chaque modification : numéro de version + une copie de secours
-- (au plus une toutes les 5 minutes, les 50 dernières par van).
create or replace function public.van_avant_modif() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.version := old.version + 1;
  new.modifie_le := now();
  if old.plan is not null and not exists (
    select 1 from public.vans_historique h
    where h.van_id = old.id and h.cree_le > now() - interval '5 minutes'
  ) then
    insert into public.vans_historique (van_id, nom, plan, version)
    values (old.id, old.nom, old.plan, old.version);
    delete from public.vans_historique h
    where h.van_id = old.id and h.id not in (
      select k.id from public.vans_historique k
      where k.van_id = old.id order by k.id desc limit 50);
  end if;
  return new;
end $$;

drop trigger if exists van_avant_modif on public.vans;
create trigger van_avant_modif before update on public.vans
for each row execute function public.van_avant_modif();

-- ---------- 3. Le catalogue : une fiche par édition ----------
create table if not exists public.editeurs (
  nom           text primary key,
  distributeur  text
);

create table if not exists public.livres (
  id               uuid primary key default gen_random_uuid(),
  isbn             text unique check (isbn ~ '^97[89][0-9]{10}$'), -- vide pour un livre ancien
  titre            text not null,
  auteurs          text,
  editeur          text references public.editeurs (nom) on update cascade,
  collection       text,
  genre            text,
  format           text not null default 'poche' check (format in ('poche', 'gf', 'bd')),
  hauteur_mm       smallint check (hauteur_mm > 0),
  largeur_mm       smallint check (largeur_mm > 0),
  epaisseur_mm     smallint check (epaisseur_mm > 0),
  poids_g          integer  check (poids_g > 0),
  mesures_estimees boolean not null default true,
  pages            integer,
  parution         text,
  prix_neuf        integer check (prix_neuf >= 0),
  source           text not null default 'bnf',
  cree_le          timestamptz not null default now()
);
create index if not exists livres_editeur on public.livres (editeur);

-- ---------- 4. Le stock, séparé par lieu ----------
create table if not exists public.lieux (
  id   text primary key,
  nom  text not null
);
insert into public.lieux (id, nom) values
  ('van', 'Dans le van'), ('exterieur', 'À l''extérieur')
on conflict (id) do nothing;

create table if not exists public.stock (
  id          uuid primary key default gen_random_uuid(),
  livre_id    uuid not null references public.livres (id),
  lieu        text not null references public.lieux (id),
  etat        text not null default 'neuf'
              check (etat in ('neuf', 'tres_bon', 'bon', 'correct')),
  quantite    integer not null default 0 check (quantite >= 0),
  prix_vente  integer check (prix_vente >= 0),
  modifie_le  timestamptz not null default now(),
  unique nulls not distinct (livre_id, lieu, etat, prix_vente)
);
create index if not exists stock_lieu on public.stock (lieu);

-- Prix d'achat à part : visible par l'équipe, jamais par le public.
create table if not exists public.stock_prive (
  stock_id    uuid primary key references public.stock (id) on delete cascade,
  prix_achat  integer check (prix_achat >= 0)
);

create table if not exists public.mouvements (
  id        bigint generated always as identity primary key,
  livre_id  uuid not null references public.livres (id),
  lieu      text not null references public.lieux (id),
  etat      text not null,
  delta     integer not null check (delta <> 0),
  motif     text not null check (motif in ('entree', 'vente', 'transfert', 'correction')),
  cree_le   timestamptz not null default now()
);
create index if not exists mouvements_livre on public.mouvements (livre_id, cree_le desc);
create index if not exists mouvements_date  on public.mouvements (cree_le desc);

-- Entrée, vente ou correction. Le calcul se fait dans la base : deux ventes
-- au même moment sur deux téléphones sont bien comptées toutes les deux.
create or replace function public.ajuster_stock(p_stock uuid, p_delta integer, p_motif text)
returns integer language plpgsql security definer set search_path = '' as $$
declare s public.stock;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  update public.stock set quantite = quantite + p_delta, modifie_le = now()
  where id = p_stock returning * into s;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif)
  values (s.livre_id, s.lieu, s.etat, p_delta, p_motif);
  return s.quantite;
end $$;

-- Transfert entre le van et l'extérieur : tout passe, ou rien ne bouge.
create or replace function public.transferer_stock(p_stock uuid, p_vers text, p_quantite integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare s public.stock; d uuid;
begin
  if not public.est_equipe() then raise exception 'Réservé à l''équipe' using errcode = '42501'; end if;
  if p_quantite is null or p_quantite < 1 then raise exception 'Quantité non valide'; end if;
  update public.stock set quantite = quantite - p_quantite, modifie_le = now()
  where id = p_stock returning * into s;
  if not found then raise exception 'Ligne de stock introuvable'; end if;
  if s.lieu = p_vers then raise exception 'Le livre est déjà à cet endroit'; end if;
  insert into public.stock as t (livre_id, lieu, etat, quantite, prix_vente)
  values (s.livre_id, p_vers, s.etat, p_quantite, s.prix_vente)
  on conflict (livre_id, lieu, etat, prix_vente)
  do update set quantite = t.quantite + excluded.quantite, modifie_le = now()
  returning t.id into d;
  insert into public.stock_prive (stock_id, prix_achat)
  select d, prix_achat from public.stock_prive where stock_id = p_stock
  on conflict (stock_id) do nothing;
  insert into public.mouvements (livre_id, lieu, etat, delta, motif) values
    (s.livre_id, s.lieu, s.etat, -p_quantite, 'transfert'),
    (s.livre_id, p_vers, s.etat,  p_quantite, 'transfert');
  return d;
end $$;

-- ---------- 5. Droits : tout le monde lit, seule l'équipe modifie ----------
do $$
declare t text;
begin
  foreach t in array array['equipe','vans','vans_historique','editeurs','livres',
                           'lieux','stock','stock_prive','mouvements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('drop policy if exists lecture on public.%I', t);
    execute format('drop policy if exists ajout on public.%I', t);
    execute format('drop policy if exists modif on public.%I', t);
    execute format('drop policy if exists suppression on public.%I', t);
  end loop;

  -- Visible par tous
  foreach t in array array['vans','editeurs','livres','lieux','stock'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('create policy lecture on public.%I for select to anon, authenticated using (true)', t);
  end loop;

  -- Visible par l'équipe seulement
  foreach t in array array['vans_historique','stock_prive','mouvements'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy lecture on public.%I for select to authenticated using ((select public.est_equipe()))', t);
  end loop;

  -- Modifiable par l'équipe
  foreach t in array array['vans','editeurs','livres','stock','stock_prive'] loop
    execute format('create policy modif on public.%I for update to authenticated using ((select public.est_equipe())) with check ((select public.est_equipe()))', t);
  end loop;
  foreach t in array array['editeurs','livres','stock','stock_prive'] loop
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy ajout on public.%I for insert to authenticated with check ((select public.est_equipe()))', t);
    execute format('create policy suppression on public.%I for delete to authenticated using ((select public.est_equipe()))', t);
  end loop;
end $$;

-- Les vans : on change le nom et le plan. Ni ajout ni suppression : toujours 10.
grant update (nom, plan) on public.vans to authenticated;

revoke execute on function public.van_avant_modif() from public, anon, authenticated;
revoke execute on function public.est_equipe() from public, anon;
revoke execute on function public.ajuster_stock(uuid, integer, text) from public, anon;
revoke execute on function public.transferer_stock(uuid, text, integer) from public, anon;
grant execute on function public.est_equipe() to authenticated;
grant execute on function public.ajuster_stock(uuid, integer, text) to authenticated;
grant execute on function public.transferer_stock(uuid, text, integer) to authenticated;

-- ---------- 6. Temps réel : chacun voit les changements des autres ----------
do $$
declare t text;
begin
  foreach t in array array['vans','livres','stock'] loop
    if not exists (select 1 from pg_publication_tables
                   where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

commit;

-- ---------- Contrôle : doit afficher 10 vans et au moins 1 membre ----------
select (select count(*) from public.vans)   as vans,
       (select count(*) from public.equipe) as membres_equipe;
