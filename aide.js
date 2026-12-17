/* Aide : quelques phrases par page. Chaque ligne : [ce que tu veux faire, comment]. Change les textes ici. */
(()=>{
'use strict';
const{$,haut,fermable,esc}=TV;
const AIDE={
vendre:['Vendre',[
 ['Ajouter un livre à la vente','Passe la douchette sur son code-barres, touche « Scanner » pour utiliser l\'appareil photo, ou tape son titre en haut.'],
 ['Journaux et goodies','Ils n\'ont pas de code-barres : touche leur image.'],
 ['Changer un prix','Touche le prix de l\'article dans la vente, à côté du petit crayon.'],
 ['Rendre la monnaie','Ouvre « Monnaie à rendre », touche le billet reçu : le site calcule.'],
 ['Tu t\'es trompé','Juste après, touche « Annuler cette vente ». Plus tard, va dans Ventes et touche la vente.'],
 ['Le stock dit zéro, mais tu as le livre','Vends-le quand même : le stock sera corrigé.'],
 ['Pas de réseau','Continue à vendre. Les ventes s\'envoient toutes seules quand le réseau revient.']]],
stock:['Stock',[
 ['Ajouter un livre neuf','Touche « Ajouter », puis « Livre », et scanne son code-barres. Vérifie la quantité et le prix, puis « Ajouter au stock ».'],
 ['Racheter un livre d\'occasion','Touche « Ajouter », puis « Livre d\'occasion ». Scanne le livre, choisis son état : le site propose un prix.'],
 ['Trouver un livre','Tape le début du titre ou de l\'auteur. Une faute de frappe ne gêne pas.'],
 ['Changer un prix','Ouvre le livre et touche son prix.'],
 ['La quantité est fausse','Ouvre le livre, puis Stock, puis « Corriger la quantité ».'],
 ['Compter tout un meuble','Touche « Plus », puis « Faire l\'inventaire ».'],
 ['Imprimer des étiquettes','Ouvre le livre, puis Stock, puis « Imprimer des étiquettes ».']]],
rayons:['Rayons',[
 ['Créer un rayon','Touche « Nouveau rayon », donne un nom, une couleur, et choisis les genres qui vont dedans.'],
 ['Poser un rayon sur les étagères','Touche le rayon dans la liste, puis glisse sur les cases à remplir. Touche « Terminé » à la fin.'],
 ['Mettre des livres de face','Touche une case, puis « Présentation ». Touche un « + » pour choisir le livre.'],
 ['Savoir où est un livre','Tape son titre dans « Trouver un livre » : sa case s\'allume.'],
 ['Livres sans place','Touche le bandeau jaune : le site explique pourquoi et propose une solution.'],
 ['Voir le van en 3D','Touche « Voir en 3D ».']]],
van:['Van en 3D',[
 ['Tourner autour du van','Glisse avec un doigt ou la souris. Pince ou utilise la molette pour t\'approcher.'],
 ['Voir les livres d\'une étagère','Reste sur « Voir le stock » et touche une étagère.'],
 ['Déplacer un meuble','Choisis « Aménager », touche le cadenas « Verrouillé » pour l\'ouvrir, puis glisse le meuble.'],
 ['Ajouter un meuble','Choisis « Aménager » : les meubles sont sous « Ajouter ». Touche celui que tu veux.'],
 ['Tu t\'es trompé','Touche la flèche « Annuler ».'],
 ['Revenir aux rayons','Touche la flèche en haut à gauche.']]],
ventes:['Ventes',[
 ['Voir une autre journée','Touche les flèches à côté de la date, ou choisis Semaine, Mois ou Année.'],
 ['Annuler une vente','Touche l\'article dans la liste, puis « Annuler la vente ».'],
 ['Corriger un prix oublié','Touche l\'article, puis « Changer le prix ».'],
 ['Sans TVA et gain','« Sans TVA » enlève la taxe. « Gain » enlève aussi ce que les articles t\'ont coûté.'],
 ['Pour ton comptable','Touche « Exporter » : un tableur se télécharge avec les ventes affichées.']]],
inventaire:['Inventaire',[
 ['Compter','Choisis un meuble, puis scanne tous ses livres, un par un, même les doubles. Sans code-barres, touche « + ».'],
 ['Faire une pause','Tu peux fermer la page. Ton compte est gardé sur cet appareil.'],
 ['À la fin','Touche « J\'ai tout compté ». Le site montre les différences. Coche celles à corriger : rien d\'autre ne change.']]],
etiquettes:['Étiquettes',[
 ['Imprimer','Choisis ta planche d\'autocollants, ou du papier ordinaire à découper, puis touche « Imprimer ».'],
 ['Les étiquettes sont décalées','Dans la fenêtre d\'impression, règle l\'échelle sur 100 % et les marges sur « Aucune ».'],
 ['Planche déjà commencée','Touche, sur l\'aperçu, la première étiquette encore libre.'],
 ['À quoi sert le code-barres','Quand tu le scannes pour vendre, le site sait tout de suite quel livre, dans quel état et à quel prix.']]],
occasion:['Rachats d\'occasion',[
 ['À quoi sert cette liste','Elle t\'aide à remplir ton registre papier, qui reste obligatoire pour vendre de l\'occasion. Recopie chaque ligne.'],
 ['Ce que le site ne garde pas','L\'adresse et la pièce d\'identité du vendeur : écris-les seulement dans le registre papier.'],
 ['Une erreur','Touche la corbeille : le livre sort du stock et la ligne reste, barrée.']]],
suivi:['Commandes, retours et dépôts',[
 ['Mis de côté','Les livres réservés pour quelqu\'un. Quand la personne vient, touche « Vendre ».'],
 ['À commander','Choisis les livres, touche « Copier la liste » et colle-la dans ta commande. Puis « C\'est commandé », et « Reçu » à l\'arrivée.'],
 ['À rendre','Les livres neufs qui ne se vendent pas. Coche ceux que tu renvoies au distributeur.'],
 ['Dépôts','Les livres qu\'une personne t\'a confiés. Le site calcule ce que tu lui dois sur les livres vendus.']]]};
const PARTOUT=[['Agrandir les textes','Touche le bouton rond en haut à droite, puis « Très grand ».'],['Garder une copie de tout','Dans le même menu : « Télécharger une sauvegarde ». Fais-le de temps en temps.'],['Te tromper n\'est pas grave','Après chaque action, un bouton « Annuler » reste 30 secondes en bas de l\'écran.']];
const page=()=>{const n=location.pathname.split('/').pop().replace('.html','');return AIDE[n]?n:'stock'},liste=L=>`<ul class="aides">${L.map(([a,b])=>`<li><b>${esc(a)}</b><p>${esc(b).replace(/« /g,'«\u00a0').replace(/ ([»:;?!])/g,'\u00a0$1')}</p></li>`).join('')}</ul>`;
document.addEventListener('click',e=>{if(!e.target.closest('#aide'))return;let d=$('#daide');if(!d){d=document.createElement('dialog');d.id='daide';d.setAttribute('aria-labelledby','dai-t');document.body.append(d);fermable(d)}
 const[t,L]=AIDE[page()];d.innerHTML=`${haut('Aide : '+esc(t),'dai-t')}${liste(L)}<h3>Partout dans le site</h3>${liste(PARTOUT)}<button type="button" class="pri grand" data-ferme style="width:100%;margin-top:var(--s6)">C'est compris</button>`;d.showModal();d.scrollTop=0});
})();
