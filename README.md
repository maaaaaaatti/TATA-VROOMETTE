# TATA VROOMETTE

Le site du van-librairie : aménager le van en 3D, référencer les livres et suivre le stock.

- **Stock** (`index.html`, page d'accueil) : livres, journaux, goodies et merch. Recherche tolérante aux fautes dans le stock, puis dans le catalogue de la BnF, scan du code-barres, vente, export.
- **Rayons** (`rayons.html`) : les bibliothèques vues de face. On choisit un rayon et on glisse sur les cases ; on choisit aussi les livres des présentoirs.
- **Van 3D** (`van.html`) : aménager les 10 vans partagés, dedans, dehors et sur les portes arrière.
- **Ventes** (`ventes.html`) : historique et totaux par jour, semaine, mois ou année (équipe seulement).

Il n'y a qu'un stock. Chaque livre a un emplacement, dans le van ou dehors, qui se change d'un bouton sur sa fiche.

Tout le monde peut consulter. Seul le compte d'équipe peut modifier.

## Créer le compte d'équipe

1. Dans Supabase, projet TATA VROOMETTE : **Authentication > Users > Add user**. Entrer une adresse et un mot de passe long, cocher **Auto Confirm User**.
2. Dans **SQL Editor**, donner les droits à ce compte (changer l'adresse) :

   ```sql
   insert into public.equipe (user_id)
   select id from auth.users where email = 'adresse@exemple.fr';
   ```
3. Dans les réglages d'Authentication, désactiver les nouvelles inscriptions.

## Les deux phases d'un van

- **Phase test** : on aménage (meubles, étagères, cotes) et on voit le nombre maximal de livres.
- **Phase live** : la même structure, avec seulement les livres en stock. On cherche un livre pour savoir où le poser ou le trouver.

La place d'un livre est calculée : par rayon, puis format, puis auteur. Son rayon vient de son genre (ou d'un autre critère), sauf s'il est choisi à la main sur sa fiche. Ajouter ou vendre un livre peut décaler les suivants.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `theme.css` | Toutes les couleurs, polices, tailles, arrondis et espacements, au même endroit |
| `commun.js`, `commun.css` | Connexion, données en direct, style partagé |
| `rayons.js`, `rayons.css` | La mise en rayon en 2D et les présentoirs |
| `plans.js` | Lecture et modification des plans depuis Stock et Rayons |
| `van.js`, `van.css` | Le van en 3D, les 10 vans |
| `ventes.html`, `ventes.js` | Historique des ventes, totaux, export (équipe seulement) |
| `tableur.js` | Export Excel |
| `rangement.js` | Plan d'un van, capacité et place de chaque livre (utilisé par Stock, Rayons et Van 3D) |
| `livres.js`, `livres.css` | Recherche BnF, fiches, stock, scanner, export |
| `base/01-creation.sql`, `base/02-stock-et-vans.sql`, `base/03-ventes.sql`, `base/04-produits.sql`, `base/05-catalogue.sql` |
| `base/fonctions/catalogue.ts` | Fonction Supabase « catalogue » : interroge la BnF une seule fois par question, et récupère les couvertures | La base, à lancer dans cet ordre sur un projet Supabase neuf |
| `.github/workflows/sauvegarde.yml` | Copie de la base deux fois par jour dans la branche `sauvegardes` |
| `lib/`, `polices/` | Bibliothèques et polices hébergées ici, sans service tiers ([licences](lib/LICENCES.txt)) |

L'adresse et la clé Supabase dans `commun.js` sont publiques par conception : les droits sont vérifiés par la base. Ne jamais mettre ici une clé `sb_secret_…`.

## Retrouver une version

- **Un van** : onglet Van, puis « Versions précédentes ».
- **Toute la base** : branche `sauvegardes`, un enregistrement par jour. Les prix d'achat et les ventes n'y sont pas, car ce dépôt est public : exporter régulièrement la page Ventes.

Données des livres : catalogue général de la BnF (Licence Ouverte), complété par Open Library.
