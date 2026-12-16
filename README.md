# TATA VROOMETTE

Le site du van-librairie : aménager le van en 3D, référencer les livres et suivre le stock.

- **Van en 3D** (`index.html`) : 10 vans partagés entre tous, bibliothèques dans le van, dehors et sur les portes arrière, rayons remplis avec les vrais livres.
- **Livres et stock** (`livres.html`) : recherche par ISBN, titre ou auteur dans le catalogue de la BnF, scan du code-barres, neuf et occasion, stock du van et de l'extérieur, export Excel.

Tout le monde peut consulter. Seul le compte d'équipe peut modifier.

## Créer le compte d'équipe

1. Dans Supabase, projet TATA VROOMETTE : **Authentication > Users > Add user**. Entrer une adresse et un mot de passe long, cocher **Auto Confirm User**.
2. Dans **SQL Editor**, donner les droits à ce compte (changer l'adresse) :

   ```sql
   insert into public.equipe (user_id)
   select id from auth.users where email = 'adresse@exemple.fr';
   ```
3. Dans les réglages d'Authentication, désactiver les nouvelles inscriptions.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `commun.js`, `commun.css` | Connexion, données en direct, style partagé |
| `van.js`, `van.css` | Le van en 3D, les rayons, les 10 vans |
| `livres.js`, `livres.css` | Recherche BnF, fiches, stock, scanner, export |
| `base/01-creation.sql`, `base/02-stock-et-vans.sql` | La base, à lancer dans cet ordre sur un projet Supabase neuf |
| `.github/workflows/sauvegarde.yml` | Copie de la base deux fois par jour dans la branche `sauvegardes` |
| `lib/`, `polices/` | Bibliothèques et polices hébergées ici, sans service tiers ([licences](lib/LICENCES.txt)) |

L'adresse et la clé Supabase dans `commun.js` sont publiques par conception : les droits sont vérifiés par la base. Ne jamais mettre ici une clé `sb_secret_…`.

## Retrouver une version

- **Un van** : onglet Van, puis « Versions précédentes ».
- **Toute la base** : branche `sauvegardes`, un enregistrement par jour. Les prix d'achat n'y sont pas, car ce dépôt est public.

Données des livres : catalogue général de la BnF (Licence Ouverte), complété par Open Library.
