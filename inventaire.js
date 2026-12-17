/* Inventaire : on choisit une étagère (ou tout), on scanne, le site montre les écarts, et on corrige ce que l'on veut */
(()=>{
'use strict';
const{$,esc,n0,pl,ico,haut,vide,livres,stock,dire,rate,signale,ETATS}=TV,P=TV.plans;TV.tete('stock');
const pt=$('#petit');TV.fermable(pt);
let I=null,q='',fini=false,vu=null;try{I=JSON.parse(localStorage.getItem('tv-inventaire'))}catch(e){}
const garder=()=>{try{I?localStorage.setItem('tv-inventaire',JSON.stringify(I)):localStorage.removeItem('tv-inventaire')}catch(e){}};
const enStock=id=>[...stock.values()].filter(s=>s.livre_id==id).reduce((a,s)=>a+s.quantite,0),meuble=id=>P.S?.items.find(o=>o.id==id);
/* Ce que le site pense trouver : [livre, nombre] pour ce meuble, pour tout, ou pour les articles sans étagère */
function prevu(quoi=I.quoi){const M=new Map,plus=(i,n)=>n&&livres.has(i)&&M.set(i,(M.get(i)||0)+n);
 if(quoi=='tout')for(const s of stock.values())plus(s.livre_id,s.quantite);
 else if(quoi=='produits'){for(const s of stock.values())if(livres.get(s.livre_id)?.type=='produit')plus(s.livre_id,s.quantite)}
 else{const o=meuble(quoi);if(o?.t=='present')for(const i of new Set((o.av||[]).filter(Boolean)))plus(i,Math.min(1,enStock(i)));else for(const[i,L]of P.ou)for(const p of L)if(p.o.id==quoi)plus(i,p.n)}return M}
const nomDe=quoi=>quoi=='tout'?'Tout le stock':quoi=='produits'?'Journaux et goodies':meuble(quoi)?.n||'Ce meuble';
const total=M=>[...M.values()].reduce((a,n)=>a+n,0);

function depart(){const M=P.S?.items.filter(o=>o.t=='biblio'||o.t=='present')||[],L=M.map(o=>[o.id,total(prevu(o.id))]).filter(x=>x[1]),pr=total(prevu('produits'));
 return`<header class="entete"><h1>Faire l'inventaire</h1></header><p class="intro">Choisis ce que tu veux compter, puis scanne tous les livres un par un. Le site te montrera ce qui manque ou ce qui est en trop. Rien ne change dans le stock avant que tu le décides.</p>
 ${L.length||pr||stock.size?`<h2>Une étagère à la fois</h2><div class="lignes">${L.map(([id,n])=>`<button type="button" data-a="commencer" data-v="${id}">${ico('rayons')}<span>${esc(meuble(id).n)}<small>${pl(n,'livre')}</small></span>${ico('droite')}</button>`).join('')}${pr?`<button type="button" data-a="commencer" data-v="produits">${ico('tag')}<span>Journaux et goodies<small>${pl(pr,'article')}</small></span>${ico('droite')}</button>`:''}</div><h2>Ou tout d'un coup</h2><div class="lignes"><button type="button" data-a="commencer" data-v="tout">${ico('stock')}<span>Tout le stock<small>${pl(total(prevu('tout')),'article')}</small></span>${ico('droite')}</button></div>`:vide('livres','Le stock est vide','Ajoute des livres avant de faire un inventaire.')}`}

function rangee(i,attendu){const l=livres.get(i),n=I.n[i]||0,etat=n==attendu?'bon':n>attendu?'trop':n?'part':'';
 return`<li class="${etat}" data-l="${i}">${TV.couv(l,44,62)}<div class="t"><b>${esc(l.titre)}</b><small>${esc(l.auteurs||l.genre||'')}</small>${!attendu?`<p class="alerte">${I.quoi=='tout'?'Pas prévu dans le stock':`Pas prévu ici${ailleurs(i)?`. Sa place : ${esc(ailleurs(i))}`:''}`}</p>`:''}</div>
 <div class="pas"><button type="button" data-a="moins" data-v="${i}" aria-label="Un de moins, ${esc(l.titre)}">${ico('moins')}</button><input type="number" min="0" max="999" id="n-${i}" data-n="${i}" value="${n}" aria-label="Compté, ${esc(l.titre)}"><button type="button" data-a="plus" data-v="${i}" aria-label="Un de plus, ${esc(l.titre)}">${ico('plus')}</button></div><span class="sur">${attendu?`sur ${n0(attendu)}`:''}${n==attendu&&attendu?ico('coche'):''}</span></li>`}
const ailleurs=i=>P.places(i).map(p=>p.o).filter(o=>o.id!=I.quoi)[0]?.n||'';
function compter(){const A=prevu(),T=new Set([...A.keys(),...Object.keys(I.n).filter(i=>I.n[i]&&livres.has(i))]),c=[...T].reduce((a,i)=>a+(I.n[i]||0),0),t=total(A);let L=[...T];if(q.trim())L=TV.trouver(q,L.map(i=>livres.get(i))).L.map(l=>l.id);
 else L.sort((a,b)=>(b==vu)-(a==vu)||((I.n[a]||0)>=(A.get(a)||0))-((I.n[b]||0)>=(A.get(b)||0))||livres.get(a).cle.localeCompare(livres.get(b).cle));
 return`<header class="entete"><h1>${esc(nomDe(I.quoi))}</h1><button type="button" class="nu-b" data-a="arreter">Arrêter</button></header>
 <div class="compteur"><p><b id="cpt">${n0(c)}</b> sur ${n0(t)}</p><div class="m" role="img" aria-label="${n0(c)} comptés sur ${n0(t)}"><i style="width:${t?Math.min(100,c/t*100):0}%"></i></div></div>
 <form id="rech" role="search"><label for="q"><span class="saut">Chercher un livre à compter</span><input id="q" type="search" placeholder="Scanne ou tape un titre" autocomplete="off" spellcheck="false" value="${esc(q)}"></label><button type="button" id="scan" data-a="scanner" aria-label="Scanner">${ico("scan")}<span>Scanner</span></button></form>
 <ul class="nu feuille releve">${L.slice(0,200).map(i=>rangee(i,A.get(i)||0)).join('')||'<li class="rien">Aucun livre trouvé.</li>'}</ul>
 <div class="fin"><button type="button" class="pri grand" data-a="finir">J'ai tout compté</button></div>`}

/* Écarts. Un livre en trop ici mais connu ailleurs est seulement mal rangé : le stock ne change pas */
function ecarts(){const A=prevu(),R=[];for(const i of new Set([...A.keys(),...Object.keys(I.n)])){if(!livres.has(i))continue;const a=A.get(i)||0,n=I.n[i]||0;if(n<a)R.push({i,d:n-a,a,n});else if(n>a){const t=enStock(i),reel=Math.max(0,n-Math.max(a,t));R.push({i,d:reel,a,n,deplace:n-a-reel})}}return R}
function bilan(){const R=ecarts(),M=R.filter(r=>r.d<0),T=R.filter(r=>r.d>0),D=R.filter(r=>r.deplace>0&&!r.d),l=r=>livres.get(r.i),bloc=(t,s,L,f)=>L.length?`<section class="groupe"><header><div><h2>${t}</h2><p>${s}</p></div></header><ul class="nu">${L.map(f).join('')}</ul></section>`:'',
 ck=r=>`<li><label class="ck" for="e-${r.i}"><input type="checkbox" id="e-${r.i}" data-e="${r.i}"${I.quoi=='tout'||I.quoi=='produits'?' checked':''}>${TV.couv(l(r),40,56)}<span class="t"><b>${esc(l(r).titre)}</b><small>${n0(r.n)} trouvé${r.n>1?'s':''}, ${n0(r.a)} attendu${r.a>1?'s':''}</small></span><b class="${r.d<0?'alerte':''}">${r.d>0?'+':'−'}${Math.abs(r.d)}</b></label></li>`;
 return`<header class="entete"><h1>${M.length||T.length?'Voici les écarts':'Tout est juste'}</h1></header>${!R.length?vide('etagere','Tout est juste',`${esc(nomDe(I.quoi))} : le compte est bon.`,'<button type="button" class="pri" data-a="clore">Terminer</button>'):`
 ${bloc('Il en manque',I.quoi=='tout'||I.quoi=='produits'?'Coche ceux que tu veux enlever du stock.':"Regarde d'abord s'ils ne sont pas sur une autre étagère. Coche seulement ceux qui ont vraiment disparu.",M,ck)}${bloc('En trop','Le stock en compte moins que ce que tu as trouvé. Coche pour les ajouter.',T,ck)}${bloc('À ranger ailleurs','Ils sont bien dans le stock, mais pas à leur place.',D,r=>`<li><a href="rayons.html#livre=${r.i}">${TV.couv(l(r),40,56)}<span class="t"><b>${esc(l(r).titre)}</b><small>${ailleurs(r.i)?'Sa place : '+esc(ailleurs(r.i)):'Pas encore de place'}</small></span>${ico('droite')}</a></li>`)}
 <p class="alerte" id="err" role="alert"></p><div class="fin deux"><button type="button" data-a="reprendre">Continuer à compter</button><button type="button" class="pri" data-a="corriger" id="b-cor">Corriger le stock</button></div>`}`}

function peindre(){const z=$('#page'),id=document.activeElement?.id,pos=document.activeElement?.selectionStart;
 if(!TV.equipe)return z.innerHTML=vide('cadenas',"Réservé à l'équipe","Connecte-toi pour faire l'inventaire.",'<button type="button" class="pri" data-a="entrer">Se connecter</button>');
 if(!TV.etat.pret||!P.pret)return z.innerHTML=TV.etat.erreur?vide('livres','Le stock ne se charge pas',esc(TV.etat.erreur),'<button type="button" class="pri" data-a="recharger">Réessayer</button>'):'<p class="attente">Chargement du stock…</p>';
 if(I&&I.quoi!='tout'&&I.quoi!='produits'&&!meuble(I.quoi))I=null;z.innerHTML=!I?depart():fini?bilan():compter();bouton();if(id){const e=document.getElementById(id);e?.focus({preventScroll:true});if(id=='q')e?.setSelectionRange(pos,pos)}}
const bouton=()=>{const b=$('#b-cor');if(b){const n=document.querySelectorAll('[data-e]:checked').length;b.textContent=n?`Corriger ${pl(n,'livre')}`:'Ne rien changer'}};
function compte(i,d){I.n[i]=Math.max(0,Math.min(999,(I.n[i]||0)+d));vu=i;garder();peindre();signale($('#cpt'))}
function code(c){const r=TV.lireCode(c);if(!r.livre){TV.bip(300);dire(`Le code ${r.code} n'est pas dans le stock.`,r.isbn?"L'ajouter":null,()=>window.open(`./#q=${r.isbn}`,'_blank'),1);return'Pas dans le stock.'}q='';compte(r.livre.id,1);const a=prevu().get(r.livre.id)||0,n=I.n[r.livre.id];return`${r.livre.titre} : ${n0(n)}${a?` sur ${n0(a)}`:', pas prévu ici'}`}

async function corriger(){const R=ecarts(),C=[...document.querySelectorAll('[data-e]:checked')].map(e=>R.find(r=>r.i==e.dataset.e)).filter(Boolean),b=$('#b-cor');b.disabled=true;let n=0;
 try{for(const r of C){let d=r.d;const S=[...stock.values()].filter(s=>s.livre_id==r.i).sort((a,b)=>b.quantite-a.quantite);if(!S.length)continue;
   if(d>0){await TV.corrigerStock(S[0].id,d,'inventaire')}else for(const s of S){const k=Math.min(-d,s.quantite);if(k>0){await TV.corrigerStock(s.id,-k,'inventaire');d+=k}if(!d)break}n++;I.n[r.i]=undefined;delete I.n[r.i]}
  const nom=nomDe(I.quoi);I=null;fini=false;garder();await TV.charger();dire(n?`Inventaire terminé : ${pl(n,'livre')} corrigé${n>1?'s':''}.`:`Inventaire terminé, ${nom} : rien n'a changé.`);peindre()}
 catch(e){await TV.charger();peindre();$('#err')&&($('#err').textContent=TV.motif(e))}}

const A={commencer:v=>{I={quoi:v=='tout'||v=='produits'?v:+v,n:{},t:Date.now()};fini=false;vu=null;garder();peindre();scrollTo(0,0);if(matchMedia('(pointer:fine)').matches)$('#q')?.focus()},plus:i=>compte(i,1),moins:i=>compte(i,-1),
 arreter:()=>{const n=Object.values(I.n).reduce((a,b)=>a+b,0),fin=()=>{I=null;q='';garder();pt.close();peindre()};if(!n)return fin();pt.innerHTML=`${haut('Arrêter cet inventaire ?','pt-t')}<div class="pile"><p>Tu as compté ${pl(n,'article')}. Ton compte sera perdu. Le stock ne change pas.</p><button type="button" class="pri grand" data-ferme>Continuer à compter</button><button type="button" class="grave" data-a="oui">Arrêter</button></div>`;A.oui=fin;pt.showModal()},
 finir:()=>{fini=true;peindre();scrollTo(0,0)},reprendre:()=>{fini=false;peindre()},clore:()=>{I=null;fini=false;garder();peindre();dire('Inventaire terminé.')},corriger,entrer:()=>TV.connexion(),recharger:()=>TV.charger(),
 scanner:()=>TV.scanner({titre:nomDe(I.quoi),continu:1,tous:1,lu:code,tape:x=>{if(/^\d{8,}$/.test(TV.chiffres(x))||TV.isbn(x)){$('#ca-q').value='';$('#ca-e').textContent=code(x);return}TV.fermerScanner();q=x;peindre()},bas:'<button type="button" class="pri grand" data-ferme>Terminé</button>'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v,b)});
let tq;document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value;clearTimeout(tq);tq=setTimeout(()=>{if(TV.isbn(q)?.ok){const c=q;q='';code(c)}else peindre()},200)}});
document.addEventListener('change',e=>{const i=e.target.dataset?.n;if(i){I.n[i]=Math.max(0,Math.min(999,Math.round(+e.target.value)||0));garder();peindre()}if(e.target.dataset?.e)bouton()});
document.addEventListener('submit',e=>{if(e.target.id!='rech')return;e.preventDefault();clearTimeout(tq);const c=q.trim();if(/^\d{8,}$/.test(TV.chiffres(c))||TV.isbn(c)){q='';$('#q').value='';code(c)}else{const L=TV.trouver(c,[...livres.values()]).L;if(c&&L.length&&!document.querySelector('.releve [data-l]')){q='';compte(L[0].id,1)}}});
TV.on('code',c=>{if(I&&!fini&&!pt.open&&TV.equipe)code(c)});
TV.on('livres',()=>!pt.open&&peindre());TV.on('plan',peindre);TV.on('session',peindre);peindre();TV.charger();
})();
