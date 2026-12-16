-- =====================================================================
-- Étape 4 : produits personnalisés (journaux, goodies, merch), TVA par article, photos
-- À lancer après 03-ventes.sql. Peut être relancé : rien n'est effacé.
-- =====================================================================
alter table public.livres add column if not exists type text not null default 'livre' check (type in ('livre', 'produit'));
alter table public.livres add column if not exists tva numeric(4,2) not null default 5.5 check (tva between 0 and 30);
-- Une couverture est une adresse web, ou une petite photo enregistrée directement
alter table public.livres drop constraint if exists livres_couverture_check;
alter table public.livres add constraint livres_couverture_check check (
  couverture ~ '^https://' or (length(couverture) < 90000 and couverture ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'));
