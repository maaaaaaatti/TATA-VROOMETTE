# TATA VROOMETTE

Le site du van-librairie : aménager le van en 3D, référencer les livres et suivre le stock.

- **Vendre** (`vendre.html`) : on scanne (appareil photo ou douchette) ou on cherche, le total s'affiche, un bouton termine la vente. Remise, monnaie à rendre, annulation de toute la vente.
- **Stock** (`index.html`, page d'accueil) : livres, journaux, goodies et merch. Recherche tolérante aux fautes dans le stock, puis dans le catalogue de la BnF, scan du code-barres, vente, export.
- **Inventaire** (`inventaire.html`, ouvert depuis le menu « ⋯ » de Stock ou de Rayons) : on choisit une étagère ou tout le stock, on scanne tout, le site montre les écarts et corrige seulement ce qu'on coche.
- **Racheter des livres d'occasion** (depuis « Ajouter » ou le menu « ⋯ » de Stock) : on scanne, on choisit l'état, le site propose un prix de vente et un prix d'achat, puis donne le total à payer. Les pourcentages se règlent dans `theme.css` (`--used-…`).
- **Étiquettes** (`etiquettes.html`) : prix, état et code-barres, sur planches d'autocollants A4 ou papier ordinaire. Le code-barres désigne le livre, son état et son prix.
- **Rachats d'occasion** (`occasion.html`) : la liste des rachats par mois, à recopier dans le registre papier. Cette liste ne remplace pas le registre officiel.
- **Commandes, retours et dépôts** (`suivi.html`, depuis le menu « ⋯ » de Stock) : livres mis de côté pour quelqu'un (un prénom et une note, rien d'autre), livres à commander par distributeur avec la liste à copier, livres neufs à rendre, livres en dépôt et ce qui est dû à chacun.
- **Rayons** (`rayons.html`) : les bibliothèques vues de face. On choisit un rayon et on glisse sur les cases ; on choisit aussi les livres des présentoirs, qu'ils soient rangés dans le van ou dehors. Les meubles sont sur deux lignes qui défilent de côté : à l'intérieur, puis à l'extérieur (portes arrière d'abord, meubles posés dehors ensuite). Au-dessus de chacun : son nom, sa place en mots et sur un petit plan du van.
- **Van 3D** (`van.html`, ouvert depuis Rayons) : aménager les 10 vans partagés, dedans, dehors et sur les portes arrière.
- **Ventes** (`ventes.html`) : historique et totaux par jour, semaine, mois ou année (équipe seulement). S'ouvre sur aujourd'hui. Montre aussi les livres les plus vendus et ceux qui dorment depuis six mois.

**Sans réseau**, le site s'ouvre quand même : il garde une copie du stock, des plans et des couvertures dans le navigateur. On peut chercher et vendre ; les ventes attendent sur l'appareil et partent toutes seules au retour du réseau, une seule fois chacune (il faut pour cela `base/06-boutique.sql`). Sur tablette ou téléphone, « Mettre une icône sur cet appareil » (menu du compte) l'installe comme une application.

Il n'y a qu'un stock, sans lieu à régler : c'est l'étagère où un livre est rangé qui dit où il est, dans le van, sur une porte ou dehors. Un rayon remplit d'abord ses cases du van, puis celles de dehors. (La colonne `lieu` de la base n'est plus utilisée ; elle vaut toujours `van`.)

Tout le monde peut consulter. Seul le compte d'équipe peut modifier.

## Créer le compte d'équipe

1. Dans Supabase, projet TATA VROOMETTE : **Authentication > Users > Add user**. Entrer une adresse et un mot de passe long, cocher **Auto Confirm User**.
2. Dans **SQL Editor**, donner les droits à ce compte (changer l'adresse) :

   ```sql
   insert into public.equipe (user_id)
   select id from auth.users where email = 'adresse@exemple.fr';
   ```
3. Dans les réglages d'Authentication, désactiver les nouvelles inscriptions.

## Case en présentation

Chaque case d'une bibliothèque se range par tranche ou en présentation ; ce réglage ne touche que cette case. En présentation, les couvertures sont de face : un emplacement par titre, les autres exemplaires empilés derrière. Avec les « + », on y met n'importe quel livre, quel que soit son rayon ; son rayon ne change pas. On glisse les couvertures pour changer l'ordre ou de case, et « Ranger tout seul » ne touche pas à ces cases. Dans le plan du van : `fa` sur le meuble, `{"ligne-colonne": [livres]}`.

## Les deux modes du Van 3D

- **Aménager** : on glisse les meubles dans le van, on règle les étagères et les mesures, et on voit le nombre maximal de livres. Un encadré vert, orange ou rouge dit si tout va bien.
- **Voir le stock** : la même structure, avec seulement les livres en stock. On cherche un livre, la vue s'en approche.

La place d'un livre est calculée : par rayon, puis format, puis auteur. Son rayon vient de son genre (ou d'un autre critère), sauf s'il est choisi à la main sur sa fiche. Ajouter ou vendre un livre peut décaler les suivants.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `theme.css` | Toutes les couleurs, polices, tailles, arrondis et espacements, au même endroit |
| `commun.js`, `commun.css` | Connexion, données en direct, style partagé |
| `etagere.js`, `etagere.css` | Le dessin d'une bibliothèque vue de face (Rayons et Van 3D) |
| `rayons.js`, `rayons.css` | La mise en rayon en 2D et les présentoirs |
| `aide.js` | Les textes du bouton « Aide », page par page |
| `boutique.js` | Codes-barres, vente en cours, livres mis de côté, sauvegarde (toutes les pages) |
| `vendre.js`, `vendre.css` | La page Vendre |
| `inventaire.html`, `inventaire.js` | L'inventaire |
| `etiquettes.html`, `etiquettes.js`, `occasion.html`, `occasion.js`, `occasion.css` | Étiquettes et rachats d'occasion |
| `sw.js`, `manifest.webmanifest`, `icones/` | Le site gardé dans le navigateur, et son icône. Un nouveau fichier du site doit être ajouté à la liste de `sw.js` |
| `suivi.html`, `suivi.js` | Mis de côté, commandes, retours, dépôts |
| `plans.js` | Lecture et modification des plans depuis Stock et Rayons |
| `van.js`, `van.css` | Le van en 3D, les vans partagés |
| `ventes.html`, `ventes.js` | Historique des ventes, totaux, export (équipe seulement) |
| `tableur.js` | Export Excel |
| `rangement.js` | Plan d'un van, capacité et place de chaque livre (utilisé par Stock, Rayons et Van 3D) |
| `livres.js`, `livres.css` | Recherche BnF, fiches, stock, scanner, export |
| `base/01-creation.sql`, `base/02-stock-et-vans.sql`, `base/03-ventes.sql`, `base/04-produits.sql`, `base/05-catalogue.sql`, `base/06-boutique.sql` | La base, à lancer dans cet ordre sur un projet Supabase neuf |
| `base/fonctions/catalogue.ts` | Fonction Supabase « catalogue » : interroge la BnF une seule fois par question, et récupère les couvertures |
| `.github/workflows/sauvegarde.yml` | Copie de la base deux fois par jour dans la branche `sauvegardes` |
| `lib/`, `polices/` | Bibliothèques et polices hébergées ici, sans service tiers ([licences](lib/LICENCES.txt)) |

L'adresse et la clé Supabase dans `commun.js` sont publiques par conception : les droits sont vérifiés par la base. Ne jamais mettre ici une clé `sb_secret_…`.

## Changer l'apparence

Chacun choisit sur son appareil la taille du texte (Normal, Grand, Très grand) et l'affichage clair ou sombre, dans le menu du compte, en haut à droite. Les trois tailles se règlent à la fin de `theme.css`.

Tout est dans `theme.css` : couleurs (claires et sombres), police, tailles, espacements et coins. Les quatre premiers réglages (`--text-scale`, `--space-scale`, `--round`, `--line-scale`) agrandissent ou réduisent tout le site d'un coup. Les coins sont en « squircle » de 25 px dans Chrome et Edge récents, arrondis classiques ailleurs.

Après un changement, augmenter le numéro `?v=` dans les quatre pages pour que les navigateurs prennent la nouvelle version.

## Retrouver une version

- **Un van** : page Van 3D, toucher le nom du van, puis « Versions précédentes ».
- **Toute la base** : branche `sauvegardes`, un enregistrement par jour. Les prix d'achat et les ventes n'y sont pas, car ce dépôt est public : exporter régulièrement la page Ventes.

Données des livres : catalogue général de la BnF (Licence Ouverte), complété par Open Library.
