/* Page Vendre : on scanne ou on cherche, le total s'affiche, un seul bouton termine la vente */
(()=>{
'use strict';
const{$,esc,n0,euro,pl,ico,haut,vide,livres,stock,cents,dire,rate,signale,ETATS}=TV;TV.tete('vendre');
$('#scan').innerHTML=ico('scan')+'<span>Scanner</span>';const pt=$('#petit');TV.fermable(pt);
const large=()=>innerWidth>700,viser=()=>{if(matchMedia('(pointer:fine)').matches&&!document.querySelector('dialog[open]'))$('#q').focus({preventScroll:true})};
let derniere=null,occupe=false;try{derniere=JSON.parse(sessionStorage.getItem('tv-derniere'))}catch(e){}
const etatDe=(s,l)=>l?.type=='produit'?l.genre||'Article':TV.etatLigne(s);
const lignesDe=id=>[...stock.values()].filter(s=>s.livre_id==id).sort((a,b)=>(b.quantite>0)-(a.quantite>0)||(a.etat!='neuf')-(b.etat!='neuf')||(b.prix_vente||0)-(a.prix_vente||0));
const pris=id=>TV.panier.filter(x=>x.stock==id).reduce((a,x)=>a+x.q,0);

/* ---------- À gauche : les articles ---------- */
function article(s){const l=livres.get(s.livre_id),reste=s.quantite-pris(s.id);return`<li><button type="button" class="art" data-a="ajouter" data-v="${s.id}">${TV.couv(l,52,72)}<span class="t"><b>${esc(l.titre)}</b>${l.type=='produit'?'':`<span>${esc(l.auteurs||'Auteur inconnu')}</span>`}<small>${esc(etatDe(s,l))}, ${s.quantite>0?reste>0?`${n0(reste)} en stock`:'tout est dans la vente':'épuisé'}</small></span><span class="p">${s.prix_vente!=null?euro(s.prix_vente):'<span class="alerte">Prix ?</span>'}</span><span class="plusb" aria-hidden="true">${ico('plus')}</span></button></li>`}
function choix(){const z=$('#choix'),q=$('#q').value.trim(),id=document.activeElement?.id;if(!TV.equipe)return z.innerHTML='';
 if(!TV.etat.pret)return z.innerHTML=TV.etat.erreur?vide('livres','Le stock ne se charge pas',esc(TV.etat.erreur),'<button type="button" class="pri" data-a="recharger">Réessayer</button>'):'<p class="attente">Chargement du stock…</p>';
 const code=TV.isbn(q)?.ok;let h='';
 if(q){const R=TV.trouver(code||TV.chiffres(q),[...livres.values()]).L.slice(0,30).flatMap(l=>lignesDe(l.id)).sort((a,b)=>(b.quantite>0)-(a.quantite>0)).slice(0,40);
  h=R.length?`<h2>${pl(R.length,'article')}</h2><ul class="nu feuille">${R.map(article).join('')}</ul>`:vide('cherche','Pas dans ton stock','Vérifie le titre, ou ajoute cet article au stock.',`<a class="bouton" href="./#q=${encodeURIComponent(q)}">L'ajouter au stock</a>`)}
 else{const P=[...stock.values()].filter(s=>s.quantite>0&&livres.get(s.livre_id)?.type=='produit').sort((a,b)=>livres.get(a.livre_id).titre.localeCompare(livres.get(b.livre_id).titre,'fr')),C=[...TV.cote.values()].map(r=>[r,lignesDe(r.livre_id).find(s=>s.quantite>0)]).filter(x=>x[1]);
  if(P.length)h+=`<h2>Sans code-barres</h2><div class="touches">${P.map(s=>{const l=livres.get(s.livre_id),n=pris(s.id);return`<button type="button" data-a="ajouter" data-v="${s.id}" aria-label="Ajouter ${esc(l.titre)}, ${euro(s.prix_vente)}">${TV.couv(l,76,96)}<b>${esc(l.titre)}</b><span>${s.prix_vente!=null?euro(s.prix_vente):'Prix ?'}</span>${n?`<em>${n0(n)}</em>`:''}</button>`}).join('')}</div>`;
  if(C.length)h+=`<h2>Mis de côté</h2><ul class="nu feuille">${C.map(([r,s])=>{const l=livres.get(r.livre_id);return`<li><button type="button" class="art" data-a="pour" data-v="${r.id}">${TV.couv(l,44,62)}<span class="t"><b>${esc(l.titre)}</b><span>Pour ${esc(r.prenom)}${r.quantite>1?`, ${n0(r.quantite)} exemplaires`:''}</span>${r.note?`<small>${esc(r.note)}</small>`:''}</span><span class="p">${euro(s.prix_vente)}</span><span class="plusb" aria-hidden="true">${ico('plus')}</span></button></li>`}).join('')}</ul>`;
  if(!h)h=vide('livres','Prêt à vendre','Passe la douchette sur un livre, touche « Scanner », ou tape un titre en haut.')}
 z.innerHTML=h;if(id&&id!='q')document.getElementById(id)?.focus({preventScroll:true})}

/* ---------- À droite : la vente ---------- */
function ligne(x,i){const s=stock.get(x.stock),l=livres.get(x.livre)||{titre:'Article retiré du catalogue',format:'poche'},trop=x.q-(s?.quantite??0),R=[...TV.cote.values()].filter(r=>r.livre_id==x.livre),pour=R.find(r=>r.id==x.reservation),autre=!pour&&R[0];
 return`<li>${TV.couv(l,44,62)}<div class="t"><b>${esc(l.titre)}</b><small>${esc(s?etatDe(s,l):'')}</small>${trop>0?`<p class="alerte">Le stock ${s?.quantite?`n'en compte que ${n0(s.quantite)}`:"n'en compte plus"}. Tu peux vendre quand même.</p>`:''}${pour?`<p class="pour">${ico('coche')}Pour ${esc(pour.prenom)}</p>`:autre?`<p class="pour">Mis de côté pour ${esc(autre.prenom)} <button type="button" class="lien" data-a="cest" data-v="${i}|${autre.id}">C'est pour ${esc(autre.prenom)}</button></p>`:''}
 <div class="bas"><div class="pas"><button type="button" id="m-${i}" data-a="moins" data-v="${i}" aria-label="${x.q>1?'Un de moins':'Enlever'}">${ico(x.q>1?'moins':'corbeille')}</button><output aria-label="Quantité">${n0(x.q)}</output><button type="button" id="p-${i}" data-a="plus" data-v="${i}" aria-label="Un de plus">${ico('plus')}</button></div>
 <button type="button" class="nu-b prix" id="x-${i}" data-a="prix" data-v="${i}" aria-label="Changer le prix">${x.prix!=null?`${s&&s.prix_vente!=null&&s.prix_vente!=x.prix?`<s>${euro(s.prix_vente*x.q)}</s>`:''}${euro(x.prix*x.q)}`:'<span class="alerte">Prix ?</span>'}${ico('crayon')}</button></div></div></li>`}
let recu='';
function vente(){const z=$('#vente'),id=document.activeElement?.id,y=$('#panier')?.scrollTop||0,ouvert=$('#monnaie')?.open;
 if(!TV.equipe){z.innerHTML=TV.reserve('Connecte-toi pour vendre.');return}
 const P=TV.panier,{n,t,sans}=TV.comptePanier();
 z.innerHTML=`<header><h2>La vente</h2>${P.length?`<button type="button" class="nu-b" data-a="vider">Tout enlever</button>`:''}</header>`+(P.length?`<ul class="nu" id="panier">${P.map(ligne).join('')}</ul><footer><p class="total"><span>${pl(n,'article')}</span><b id="total">${euro(t)}</b></p>${sans?`<p class="alerte">${pl(sans,'article')} sans prix.</p>`:''}
 <details class="sect" id="monnaie"${ouvert?' open':''}><summary>Monnaie à rendre<small id="rendu-s"></small></summary><div><div class="billets">${[5,10,20,50].map(v=>`<button type="button" data-a="billet" data-v="${v}">${v} €</button>`).join('')}</div><label for="recu">Le client donne (€)<input id="recu" inputmode="decimal" autocomplete="off" value="${esc(recu)}"></label><p id="rendu" role="status"></p></div></details>
 <button type="button" class="pri" id="fin" data-a="vendre"${occupe?' disabled':''}>Vendre</button></footer>`:
 derniere?`<div class="fait">${ico('coche')}<h3>Vendu !</h3><b>${euro(derniere.t)}</b><p>${pl(derniere.n,'article')}, à ${esc(derniere.h)}${derniere.attente?'. Sera envoyé au retour du réseau':''}</p><button type="button" data-a="annuler">${ico('retour')}Annuler cette vente</button></div>`:`<p class="rien">Les articles que tu ajoutes s'affichent ici, avec le total.</p>`);
 const p=$('#panier');if(p)p.scrollTop=y;monnaie();if(id&&id!='q')document.getElementById(id)?.focus({preventScroll:true})}
function monnaie(){const z=$('#rendu');if(!z)return;const v=cents(recu),{t}=TV.comptePanier();let h='',s='';if(recu.trim()){if(Number.isNaN(v)||v==null)h='<span class="alerte">Écris un montant, par exemple 20.</span>';else if(v<t)h=`Il manque <b>${euro(t-v)}</b>`;else{h=`À rendre : <b>${euro(v-t)}</b>`;s=euro(v-t)}}z.innerHTML=h;$('#rendu-s').textContent=s}
const tout=()=>{choix();vente()};

/* ---------- Ajouter ---------- */
function ajouter(id,q=1,res=null){const s=stock.get(id);if(!s)return rate("Cet article n'est plus dans le stock.");derniere=null;TV.auPanier(s,q,res);const i=TV.panier.findIndex(x=>x.stock==id),p=$('#panier');if(p)p.children[i]?.scrollIntoView({block:'nearest'});signale($('#total'));return s}
const dit=s=>{const l=livres.get(s.livre_id);return`${l.titre}${s.prix_vente!=null?`, ${euro(s.prix_vente)}`:''}`};
function petit(titre,corps,fait){pt.innerHTML=`<form novalidate>${haut(titre,'pt-t')}<div class="pile">${corps}</div></form>`;pt.onsubmit=e=>{e.preventDefault();fait?.()};if(!pt.open)pt.showModal()}
/* Un code lu. Renvoie ce qu'il faut dire sous l'image de l'appareil photo */
function code(c){const r=TV.lireCode(c);if(r.ligne){if(r.ligne.quantite-pris(r.ligne.id)>0)return dit(ajouter(r.ligne.id));return manque(r.livre,[r.ligne])}
 if(!r.livre&&/^2\d{12}$/.test(r.code)){TV.bip(300);petit('Étiquette plus à jour','<p>Le prix ou l\'état de ce livre a changé depuis l\'impression. Tape son titre en haut pour l\'ajouter, et imprime-lui une nouvelle étiquette.</p><button type="button" class="pri" data-ferme>Chercher par titre</button>');return'Étiquette plus à jour. Cherche par titre.'}
 if(!r.livre){TV.bip(300);petit("Pas dans ton stock",`<p>Le code ${esc(r.code)} n'est pas dans ton stock.</p>${r.isbn?`<a class="bouton pri" href="./#q=${r.isbn}">L'ajouter au stock</a>`:''}<button type="button" data-ferme>Continuer la vente</button>`);return'Pas dans ton stock.'}
 const L=lignesDe(r.livre.id),D=L.filter(s=>s.quantite-pris(s.id)>0);if(D.length==1)return dit(ajouter(D[0].id));if(!D.length)return manque(r.livre,L);
 petit('Lequel ?',`<p>${esc(r.livre.titre)}</p><div class="lignes">${D.map(s=>`<button type="button" data-a="lequel" data-v="${s.id}">${esc(etatDe(s,r.livre))}<b>${s.prix_vente!=null?euro(s.prix_vente):'Prix ?'}</b></button>`).join('')}</div>`);return`${r.livre.titre} : choisis lequel.`}
/* Le livre est en main, mais le stock dit zéro : on peut le vendre quand même, le stock sera corrigé */
function manque(l,L){TV.bip(300);petit(esc(l.titre),L.length?`<p>${L.some(s=>pris(s.id))?'Tous les exemplaires du stock sont déjà dans la vente.':'Le stock dit que ce livre est épuisé.'} Si tu en as un en main, vends-le : le stock sera corrigé.</p><div class="lignes">${L.slice(0,4).map(s=>`<button type="button" data-a="lequel" data-v="${s.id}">Vendre quand même<b>${esc(etatDe(s,l))}${s.prix_vente!=null?', '+euro(s.prix_vente):''}</b></button>`).join('')}</div><button type="button" data-ferme>Ne pas l'ajouter</button>`:`<p>Ce livre n'a pas encore de stock ni de prix.</p><a class="bouton pri" href="./#livre=${l.id}">Ouvrir sa fiche</a>`);return'Épuisé, d\'après le stock.'}

/* ---------- Prix d'une ligne ---------- */
function prix(i,apres){const x=TV.panier[i],s=stock.get(x.stock),l=livres.get(x.livre),normal=s?.prix_vente,neuf=l?.type!='produit'&&x.etat=='neuf'&&normal!=null,v=c=>c==null?'':(c/100).toFixed(2).replace('.',',');
 petit('Prix de cet article',`<p>${esc(l?.titre||'')}</p><label for="pv">Prix d'un exemplaire (€)<input id="pv" inputmode="decimal" autocomplete="off" value="${v(x.prix)}"></label>${normal!=null?`<div class="puces"><button type="button" class="puce" data-a="mettre" data-v="${normal}">Prix normal, ${euro(normal)}</button><button type="button" class="puce" data-a="mettre" data-v="${Math.round(normal*.95)}">5 % de remise, ${euro(Math.round(normal*.95))}</button></div>`:`<label class="ck" for="pg"><input type="checkbox" id="pg" checked>Garder ce prix pour les prochains</label>`}<p id="pr-a" role="status"></p><p class="alerte" id="p-err" role="alert"></p><button class="pri grand">C'est bon</button>${normal==null&&apres?'<button type="button" data-a="sansprix">Vendre sans prix</button>':''}`,
 async()=>{const c=cents($('#pv').value);if(c==null||Number.isNaN(c)){$('#p-err').textContent='Écris un montant, par exemple 5,50.';return $('#pv').focus()}
  if($('#pg')?.checked&&s)try{const r=await TV.sb.rpc('modifier_ligne',{p_stock:s.id,p_etat:s.etat,p_prix_vente:c,p_prix_achat:TV.prive.get(s.id)??null});if(r.error)throw r.error;await TV.relireLignes([...new Set([s.id,r.data])]);x.stock=r.data}catch(e){$('#p-err').textContent=TV.motif(e);return}
  x.prix=c;TV.garderPanier();pt.close();apres?.()});
 const avis=()=>{const c=cents($('#pv').value);$('#pr-a').innerHTML=neuf&&c<Math.floor(normal*.95)?'<span class="alerte">Livre neuf : la loi limite la remise à 5 %.</span>':''};$('#pv').oninput=avis;$('#pv').select()}

/* ---------- Terminer ---------- */
async function finir(){const P=TV.panier;if(!P.length||occupe)return;const i=P.findIndex(x=>x.prix==null&&!x.sans);if(i>=0)return prix(i,finir);
 occupe=true;vente();const{n,t}=TV.comptePanier(),L=P.map(x=>({...x})),force=L.some(x=>x.q>(stock.get(x.stock)?.quantite??0));
 try{const V=await TV.vendre(L,force);derniere={...V,n,t,I:[...new Set(L.map(x=>x.stock))],h:new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};try{sessionStorage.setItem('tv-derniere',JSON.stringify(derniere))}catch(e){}recu='';occupe=false;TV.panier=[];$('#q').value='';tout();dire(`Vendu : ${pl(n,'article')}, ${euro(t)}.`,'Annuler',annuler);viser()}
 catch(e){occupe=false;vente();rate(e);TV.charger()}}
async function annuler(){const d=derniere;if(!d)return;derniere=null;vente();try{await TV.annulerVente(d,d.I);try{sessionStorage.removeItem('tv-derniere')}catch(e){}dire('Vente annulée. Les articles sont revenus dans le stock.')}catch(e){derniere=d;vente();rate(e)}}

const A={ajouter:id=>{ajouter(id);if($('#q').value){$('#q').value='';choix()}viser()},lequel:id=>{pt.close();ajouter(id);viser()},pour:r=>{const x=TV.cote.get(r),s=lignesDe(x.livre_id).find(s=>s.quantite>0);ajouter(s.id,x.quantite,r)},
 cest:v=>{const[i,r]=v.split('|');TV.panier[i].reservation=r;TV.garderPanier()},
 moins:i=>{const x=TV.panier[i];if(--x.q<1)TV.panier.splice(i,1);TV.garderPanier()},plus:i=>{TV.panier[i].q++;TV.garderPanier()},prix:i=>prix(+i),mettre:c=>{const e=$('#pv');e.value=(c/100).toFixed(2).replace('.',',');e.dispatchEvent(new Event('input'))},
 sansprix:()=>{const x=TV.panier.find(x=>x.prix==null&&!x.sans);x.sans=1;pt.close();finir()},
 vider:()=>{const P=TV.panier;TV.panier=[];dire('La vente est vide.','Annuler',()=>{TV.panier=P})},billet:v=>{recu=v;$('#recu').value=v;monnaie()},vendre:finir,annuler,entrer:()=>TV.connexion(),recharger:()=>TV.charger(),
 scanner:()=>TV.exiger(()=>TV.scanner({titre:'Scanner les livres',continu:1,tous:1,lu:code,tape:q=>{if(TV.isbn(q)||/^\d{8,}$/.test(TV.chiffres(q))){$('#ca-q').value='';$('#ca-e').textContent=code(q);return}TV.fermerScanner();$('#q').value=q;choix()},bas:'<button type="button" class="pri grand" data-ferme>Terminé</button>'}))};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v,b)});
document.addEventListener('input',e=>{if(e.target.id=='recu'){recu=e.target.value;monnaie()}});
let tq;$('#q').oninput=()=>{clearTimeout(tq);tq=setTimeout(choix,120)};
$('#rech').onsubmit=e=>{e.preventDefault();clearTimeout(tq);const q=$('#q').value.trim();if(!q)return;if(/^\d{8,}$/.test(TV.chiffres(q))||TV.isbn(q)){$('#q').value='';choix();code(q);return viser()}choix();const L=document.querySelectorAll('#choix .art');if(L.length==1)L[0].click()};
TV.on('code',c=>{if(pt.open)pt.close();TV.exiger(()=>code(c))});
TV.on('panier',tout);TV.on('livres',tout);TV.on('plus',tout);TV.on('session',()=>{tout();viser()});
tout();viser();TV.charger();window.__vendre={code,finir};
})();
