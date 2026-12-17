/* Page Rayons : mise en rayon vue de face. On prend une couleur, on glisse sur les cases. */
(()=>{
'use strict';
const{$,$$,esc,n0,pl,dire,encre,exiger,livres,stock,GENRES,ico,pop,haut,vide}=TV,P=TV.plans,RA=P.RA,{ZONES,zone,FORM,ETA,CRIT,PAL,etals}=RA;TV.tete('rayons');
let pin=null,pile=[],cherche='',vise=null,etat='',meubleVu=0;const dia=$('#dia'),plan=$('#plan');TV.fermable(dia);
const copie=x=>JSON.parse(JSON.stringify(x)),meuble=id=>P.S.items.find(o=>o.id==id),rayon=id=>P.S.sec.find(s=>s.id==id);
/* Toute modification passe ici : elle peut être annulée, puis part dans la base */
const photo=()=>copie({sec:P.S.sec,I:P.S.items.map(({id,cs,lv,m,av})=>({id,cs,lv,m,av}))});
function faire(fn,mot){exiger(()=>{pile.push(photo());if(pile.length>40)pile.shift();P.modifier(fn);if(mot)dire(mot,'Annuler',annuler)})}
function annuler(){const a=pile.pop();if(!a)return;P.modifier(S=>{S.sec=copie(a.sec);for(const{id,...v}of a.I){const o=S.items.find(o=>o.id==id);if(o)for(const k in v)if(v[k]!==undefined)o[k]=copie(v[k])}})}

/* ---------- Dessin ---------- */
const tel=()=>innerWidth<=700,place0=()=>tel()?innerWidth-32:Math.min(innerWidth,1680)-(innerWidth<=900?300:360);
const echelle=o=>tel()?Math.max(2.3,Math.min(3.2,(innerHeight-370)/o.h,Math.max(2.3,place0()/o.w))):Math.max(1.2,Math.min(3.8,place0()/o.w,Math.max(2.5,(innerHeight-200)/o.h)));
function trouves(){if(!cherche)return null;return new Set(cherche[0]=='='?[cherche.slice(1)]:TV.trouver(cherche,[...livres.values()]).L.map(l=>l.id))}
const total=o=>(P.RG.par[o.id]?.cases||[]).reduce((a,k)=>[a[0]+k.mis.reduce((a,m)=>a+m.n,0),a[1]+k.encore],[0,0]);
function biblio(o,T){const[n,e]=total(o);return`<figure data-f="${o.id}"><div class="glisse">${TV.etagere(o,{RG:P.RG,sec:P.S.sec,k:echelle(o),T,bouton:1})}</div><figcaption><b>${esc(o.n)}</b>${{pg:'porte gauche, ',pd:'porte droite, '}[zone(o)]||''}${n?pl(n,'livre')+', ':''}${e?'encore '+pl(e,'place'):'plein'}</figcaption></figure>`}
function presentoir(o,T){const{k,m}=etals(o),c=Math.round(Math.max(72,Math.min(112,(place0()-24-(m-1)*10)/m))),h=Math.round(c*1.45);let n=0;
 const cases=Array.from({length:k*m},(_,i)=>{const l=livres.get(o.av?.[i]);if(l)n++;return`<button type="button" class="place-av${l?' garni':''}${l&&T?.has(l.id)?' trouve':''}" data-a="place" data-v="${o.id}-${i}" style="height:${h}px" aria-label="${l?esc(l.titre)+', changer':`Place ${i+1} libre, choisir un livre`}">${l?TV.couv(l,c,h):ico('plus')}</button>`}).join('');
 return`<figure data-f="${o.id}"><div class="glisse"><div class="etal" style="--bois:${o.c};grid-template-columns:repeat(${m},${c}px)">${cases}</div></div><figcaption><b>${esc(o.n)}</b>${n>1?'glisse une couverture pour la déplacer':n?'':'touche une place pour choisir un livre'}</figcaption></figure>`}
function dessiner(){if(!P.pret||vise||prise)return;const S=P.S,T=trouves(),foc=document.activeElement?.closest?.('.case'),cle=foc&&[foc.parentNode.dataset.o,foc.dataset.c],glisse=$('.meubles')?.scrollLeft;
 $('#ref').innerHTML=[...P.V.values()].filter(v=>v.plan||v.id==P.ref).map(v=>`<option value="${v.id}"${v.id==P.ref?' selected':''}>${esc(v.nom)}</option>`).join('');
 if(pin&&!rayon(pin))pin=null;document.body.classList.toggle('pose',pin!==null);plan.classList.toggle('cherche',!!T?.size);
 /* Le présentoir passe en premier dès qu'il montre un livre */const tete=o=>o.t=='present'?o.av?.some(i=>livres.has(i))?1:-1:0,M=S.items.filter(o=>o.t=='biblio'||o.t=='present').sort((a,b)=>tete(b)-tete(a)),sans=manquants().reduce((a,r)=>a+r.n,0),figure=o=>o.t=='biblio'?biblio(o,T):presentoir(o,T);let h='';
 if(T)h+=`<p class="trouvaille" role="status"><span>${T.size?resume(T):'Aucun livre trouvé.'}</span><button type="button" data-a="oublier">Effacer</button></p>`;
 else if(M.some(o=>o.t=='biblio')&&!S.sec.length)h+=`<div class="depart"><div><h2>Crée tes rayons</h2><p>Un rayon, c'est une couleur posée sur des cases.</p></div><button type="button" data-a="nouveau">Créer un rayon</button><button type="button" class="pri" data-a="genres">Un rayon par genre</button></div>`;
 else if(sans)h+=`<div class="bandeau">${ico('attention')}<span>${pl(sans,'livre')} sans place</span><button type="button" data-a="reste">${tel()?'Corriger':'Voir et corriger'}</button></div>`;
 if(!M.length)h+=vide('etagere','Ce van est vide','Ajoute une bibliothèque dans la vue 3D, elle apparaîtra ici.',`<a class="bouton pri" href="van.html#van=${P.ref}">Aménager ce van</a>`);
 else if(tel())h+=`${M.length>1?`<div class="onglets" role="group" aria-label="Meubles">${M.map(o=>`<button type="button" data-a="aller" data-v="${o.id}">${esc(o.n)}</button>`).join('')}</div>`:''}<div class="meubles">${M.map(figure).join('')}</div>`;
 else{const Z=[['van',ZONES.van],['ext',ZONES.ext],['pg pd','Sur les portes arrière']].map(([z,t])=>[t,M.filter(o=>z.split(' ').includes(zone(o)))]).filter(x=>x[1].length);h+=Z.map(([t,I])=>`${Z.length>1?`<h2>${t}</h2>`:''}<div class="meubles">${I.map(figure).join('')}</div>`).join('')}
 plan.innerHTML=h;palette();pinceau();const d=$('.meubles');if(d&&tel()){if(glisse)d.scrollLeft=glisse;d.onscroll=suivre;suivre()}
 if(cle)plan.querySelector(`[data-o="${cle[0]}"] [data-c="${cle[1]}"]`)?.focus({preventScroll:true})}
/* Téléphone : l'onglet du meuble que l'on voit */
function suivre(){const F=[...plan.querySelectorAll('figure')],x=F.findLast(f=>f.getBoundingClientRect().left<innerWidth/2)||F[0];if(!x||x.dataset.f==meubleVu&&plan.querySelector('.onglets [aria-pressed=true]'))return;meubleVu=x.dataset.f;for(const b of plan.querySelectorAll('.onglets button')){const ici=b.dataset.v==meubleVu;b.setAttribute('aria-pressed',ici);if(ici){const z=b.parentNode;z.scrollLeft=b.offsetLeft-z.offsetLeft-60}}}
const endroit=p=>`${p.o.n}, ${p.ligne}${p.ligne==1?'re':'e'} ligne en partant du bas${p.cols>1?`, colonne ${p.col}`:''}`;
function resume(T){let n=0;for(const id of T)for(const p of P.ou.get(id)||[])n+=p.n;const av=P.S.items.filter(o=>o.av?.some(i=>T.has(i))),id=[...T][0],p=P.ou.get(id)?.[0];
 if(T.size==1)return`<b>${esc(livres.get(id)?.titre)}</b> : ${p?esc(endroit(p)):av.length?esc(av[0].n):"pas en rayon dans ce van"}.`;return n||av.length?`${pl(n+av.length,'exemplaire')} dans ce van.`:'Pas en rayon dans ce van.'}
const manquants=()=>[...P.RG.van.reste,...P.RG.ext.reste,...Object.values(P.RG.sec).flatMap(r=>r.reste)];
/* Rangés sur places en tout ; rien si le rayon n'est posé sur aucune case */
const compteR=R=>R.n?`${n0(R.ok)}/${n0(R.ok+R.cap.encore)}`:'';
function palette(){const z=$('#palette'),S=P.S,x=z.scrollLeft,y=$('.liste-r')?.scrollTop||0,f=document.activeElement?.dataset?.p;
 z.innerHTML=`<div class="liste-r">${S.sec.map(s=>`<button type="button" class="encre" data-p="${s.id}" aria-pressed="${pin==s.id}" style="--c:${s.c};--t:${encre(s.c)}"><i class="pot"></i><span>${esc(s.n)}</span><small>${compteR(P.RG.sec[s.id])}</small></button>`).join('')}<button type="button" class="encre plus" data-a="nouveau">${ico('plus')}<span>Nouveau rayon</span></button>${S.sec.length?`<button type="button" class="encre" data-p="0" aria-pressed="${pin===0}">${ico('gomme')}<span>Libérer des cases</span></button>`:''}</div>${S.sec.length?`<div class="auto"><button type="button" data-a="ranger">${ico('baguette')}Ranger tout seul</button><button type="button" class="rond" data-a="outils" aria-label="Autres actions" aria-haspopup="true">${ico('outils')}</button></div>`:''}`;
 z.scrollLeft=x;$('.liste-r').scrollTop=y;if(f!==undefined)z.querySelector(`[data-p="${f}"]`)?.focus({preventScroll:true})}
/* Barre du pinceau : ce que l'on pose, et un grand bouton pour s'arrêter */
function pinceau(){const z=$('#pinceau');if(pin===null){z.innerHTML='';return}const s=rayon(pin),c=s?s.c:'#1c1c1a',t=encre(c),B=document.body.style;B.setProperty('--pc',c);B.setProperty('--pt',t);
 B.setProperty('--cur',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34"><path d="${s?'M4 30c0-7 2-10 6-10s6 3 5 6-5 4-11 4zM13 18L27 4l4 4-13 14z':'M4 22L19 7l9 9-13 13H9z'}" fill="${s?c:'#fff'}" stroke="#fff" stroke-width="4"/><path d="${s?'M4 30c0-7 2-10 6-10s6 3 5 6-5 4-11 4zM13 18L27 4l4 4-13 14z':'M4 22L19 7l9 9-13 13H9z'}" fill="${s?c:'#fff'}" stroke="#1c1c1a" stroke-width="1.5"/></svg>`)}") 4 30,crosshair`);
 z.innerHTML=`<p>${s?`<b>${esc(s.n)}</b>Glisse sur les cases à remplir`:'<b>Libérer</b>Glisse sur les cases à vider'}</p>${pile.length?`<button type="button" class="rond" data-a="annuler" aria-label="Annuler la dernière action">${ico('retour')}</button>`:''}${s?`<button type="button" class="mod" data-a="modifier" data-v="${pin}">Modifier</button>`:''}<button type="button" class="fini" data-a="finir">Terminé</button>`}

/* ---------- Glisser pour remplir ---------- */
const coord=c=>c.dataset.c.split('-').map(Number);
function zoneVisee(){const[a,b]=[vise.de,vise.a],L=[];for(let i=Math.min(a[0],b[0]);i<=Math.max(a[0],b[0]);i++)for(let j=Math.min(a[1],b[1]);j<=Math.max(a[1],b[1]);j++)L.push([i,j]);return L}
function apercu(){const L=new Set(zoneVisee().map(x=>x.join('-')));for(const c of vise.m.querySelectorAll('.case')){c.classList.toggle('vise',L.has(c.dataset.c));c.style.setProperty('--v',vise.s?rayon(vise.s).c:vise.m.style.getPropertyValue('--bois'))}}
function poser(o,L,s){const avant=pin===null&&(s?`${pl(L.length,'case')} : ${rayon(s).n}.`:`${pl(L.length,'case')} libre${L.length>1?'s':''}.`);faire(S=>{const q=S.items.find(q=>q.id==o);if(!q?.cs)return;q.cs=q.cs.map(l=>[...l]);for(const[i,b]of L)if(q.cs[i]?.[b]!==undefined)q.cs[i][b]=s},avant)}
let avale=false,prise=null;
plan.addEventListener('pointerdown',e=>{const c=e.target.closest('.case');avale=false;if(!c||e.button)return;const[i,b]=coord(c),o=+c.parentNode.dataset.o,deja=meuble(o).cs[i][b],poignee=e.target.classList.contains('poignee');
 const s=pin!==null?pin:(poignee||e.pointerType=='mouse')&&deja?deja:null;if(s===null)return;vise={m:c.parentNode,o,s,de:[i,b],a:[i,b],deja,bouge:false};if(pin!==null||poignee)e.preventDefault();if(pin!==null)apercu()});
addEventListener('pointermove',e=>{if(!vise)return;const bord=e.clientY>innerHeight-110?14:e.clientY<30?-14:0;if(bord)scrollBy(0,bord);if(tel()){const x=e.clientX>innerWidth-34?10:e.clientX<34?-10:0;if(x)$('.meubles').scrollLeft+=x}const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.case');if(!c||c.parentNode!=vise.m)return;const a=coord(c);if(a.join()==vise.a.join())return;vise.a=a;vise.bouge=true;apercu()});
addEventListener('pointerup',()=>{if(!vise)return;const v=vise;vise=null;if(pin===null&&!v.bouge)return;avale=true;setTimeout(()=>avale=false,50);const L=v.bouge?null:[v.de];vise=v;const Z=L||zoneVisee();vise=null;poser(v.o,Z,!v.bouge&&v.deja==v.s?0:v.s);dessiner()});
addEventListener('pointercancel',()=>{if(!vise)return;vise=null;dessiner()});/* sinon, faire défiler au doigt redessinerait la page */
plan.addEventListener('click',e=>{const c=e.target.closest('.case');if(!c||avale)return;const o=+c.parentNode.dataset.o,[i,b]=coord(c);if(pin!==null){poser(o,[[i,b]],meuble(o).cs[i][b]==pin?0:pin)}else voirCase(o,i,b)});

/* Présentoir : glisser une couverture vers une autre place (appui long au doigt) */
let long;const lacher=()=>{clearTimeout(long);$('#vole')?.remove();for(const b of $$('.prise,.cible'))b.classList.remove('prise','cible')};
const decoller=e=>{const b=prise.b;prise.vole=true;b.classList.add('prise');const v=b.querySelector('.couv').cloneNode(true);v.id='vole';v.style.left=e.clientX+'px';v.style.top=e.clientY+'px';document.body.append(v)};
plan.addEventListener('pointerdown',e=>{const b=e.target.closest('.place-av.garni');if(!b||e.button||pin!==null)return;prise={b,x:e.clientX,y:e.clientY,tact:e.pointerType!='mouse'};if(prise.tact)long=setTimeout(()=>prise&&decoller(e),320);else e.preventDefault()});
addEventListener('pointermove',e=>{if(!prise)return;if(!prise.vole){if(Math.hypot(e.clientX-prise.x,e.clientY-prise.y)<8)return;if(prise.tact){clearTimeout(long);prise=null;return}decoller(e)}const v=$('#vole');v.style.left=e.clientX+'px';v.style.top=e.clientY+'px';const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.place-av');for(const x of $$('.cible'))if(x!=c)x.classList.remove('cible');c?.classList.add('cible');prise.sur=c});
addEventListener('touchmove',e=>{if(prise?.vole)e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>{if(prise)e.preventDefault()});
addEventListener('pointerup',()=>{if(!prise)return;const{b,sur,vole}=prise;prise=null;lacher();if(!vole)return;avale=true;setTimeout(()=>avale=false,50);if(sur&&sur!=b)echanger(b.dataset.v,sur.dataset.v);else dessiner()});addEventListener('pointercancel',()=>{if(!prise)return;prise=null;lacher();dessiner()});
function echanger(a,b){const[o,i]=a.split('-').map(Number),[p,j]=b.split('-').map(Number);faire(S=>{const A=S.items.find(q=>q.id==o),B=S.items.find(q=>q.id==p);if(!A||!B)return;for(const q of[A,B]){const{k,m}=etals(q);q.av=Array.from({length:k*m},(_,x)=>q.av?.[x]||null)}[A.av[i],B.av[j]]=[B.av[j],A.av[i]]},'Couverture déplacée.')}

/* ---------- Fenêtres ---------- */
const ouvrir=h=>{dia.innerHTML=h;if(!dia.open)dia.showModal();dia.scrollTop=0};
const tuile=(l,n,a='')=>`<li>${a?`<button type="button" class="tuile" ${a}>`:`<a href="./#livre=${l.id}">`}${TV.couv(l,84,122)}<b>${esc(l.titre)}</b><small>${n>1?`${n0(n)} exemplaires`:esc((l.auteurs||'').split(',')[0])}</small>${a?'</button>':'</a>'}</li>`;
let ouverte=null;
/* Une case : les livres d'abord, dans l'ordre de l'étagère ; le rayon est un seul bouton de couleur */
function voirCase(o,i,b){ouverte=[o,i,b];const q=meuble(o),k=P.RG.par[o].cases.find(k=>k.i==i&&k.b==b),L=new Map,s=k.s&&rayon(k.s);for(const m of[...k.mis].sort((a,b)=>b.z-a.z||a.x-b.x))L.set(m.b.l.id,(L.get(m.b.l.id)||0)+m.n);
 ouvrir(`${haut(`Ligne ${i+1}${q.b>1?`, colonne ${b+1}`:''}`,'di-t')}<p class="mut">${esc(q.n)}, ${k.encore?`encore ${pl(k.encore,'place')}`:'case pleine'}</p>${L.size?`<ul class="nu mur">${[...L].map(([id,n])=>tuile(livres.get(id),n)).join('')}</ul>`:vide('etagere','Aucun livre ici',s?`Les livres du rayon « ${esc(s.n)} » viendront s'y ranger.`:'Donne un rayon à cette case pour la remplir.')}<div class="pied"><button type="button" class="teint" data-a="changer" aria-haspopup="true" style="--c:${s?s.c:'var(--soft)'};--t:${s?encre(s.c):'var(--ink)'}">${s?esc(s.n):'Sans rayon'}<span>Changer</span></button></div>`)}
/* Présentoir : choisir le livre d'une place */
let place=null;
/* Le présentoir ne regarde pas où est le livre : on rappelle seulement où sont les exemplaires */
const ouPrendre=id=>{let v=0,d=0;for(const s of stock.values())if(s.livre_id==id)s.lieu=='van'?v+=s.quantite:d+=s.quantite;return v||d?[v&&`${n0(v)} dans le van`,d&&`${n0(d)} dehors`].filter(Boolean).join(', '):'Épuisé'};
function choisir(v){if(avale)return;const[o,i]=v.split('-').map(Number),l=livres.get(meuble(o).av?.[i]);place=[o,i];
 ouvrir(`${haut(l?esc(l.titre):'Mettre un livre en avant','di-t')}${l?`<p class="mut">${ouPrendre(l.id)}</p><div class="actions"><a class="bouton" href="./#livre=${l.id}">Voir le livre</a><button type="button" data-a="exposer" data-v="">Retirer du présentoir</button></div><h3>Remplacer par</h3>`:''}<label for="ch"><span class="saut">Titre ou auteur</span><input id="ch" type="search" placeholder="Titre ou auteur" autocomplete="off" style="margin:0"></label><ul class="nu mur" id="ch-l"></ul>`);proposer();if(!l&&!tel())$('#ch').focus()}
function proposer(){const deja=new Set(P.S.items.flatMap(o=>o.av||[]).filter(Boolean)),D=new Map;for(const s of stock.values())if(s.quantite>0)D.set(s.livre_id,(D.get(s.livre_id)||0)+s.quantite);const L=TV.trouver($('#ch').value,[...D.keys()].map(i=>livres.get(i)).filter(l=>l&&l.type!='produit')).L.sort((a,b)=>deja.has(a.id)-deja.has(b.id)).slice(0,40);
 $('#ch-l').innerHTML=L.map(l=>tuile(l,0,`data-a="exposer" data-v="${l.id}"`)).join('');$('#dia .vide')?.remove();if(!L.length)$('#ch-l').insertAdjacentHTML('afterend',vide('cherche',D.size?'Aucun livre trouvé':'Le stock est vide'))}
dia.addEventListener('input',e=>{if(e.target.id=='ch')proposer()});
const exposer=id=>{const[o,i]=place;dia.close();faire(S=>{const q=S.items.find(q=>q.id==o);if(!q)return;const{k,m}=etals(q);q.av=Array.from({length:k*m},(_,j)=>j==i?id||null:q.av?.[j]||null)},id?`${livres.get(id).titre} est en avant.`:'Retiré du présentoir.')};

/* ---------- Rayon : un nom, une couleur, des genres ---------- */
const valeur=(k,v)=>k=='f'?FORM[v]:k=='et'?ETA[v]:k=='g'&&v==RA.CLASSER?'Sans genre':v,cles={g:l=>[l.genre||RA.CLASSER],st:l=>l.styles||[],ed:l=>l.editeur?[l.editeur]:[]};
let ed=null,O={};
function options(k){if(k=='f')return Object.keys(FORM);if(k=='et')return Object.keys(ETA);const M=new Map(ed[k].map(v=>[v,0]));for(const l of livres.values())if(l.type!='produit')for(const v of cles[k](l))M.set(v,(M.get(v)||0)+1);return[...M].sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function editer(id){const libre=PAL.find(c=>!P.S.sec.some(s=>s.c==c))||PAL[0];ed=id?copie(rayon(id)):{id:0,n:'',c:libre,g:[],st:[],ed:[],f:[],et:[],li:[]};O=Object.fromEntries(Object.keys(CRIT).map(k=>[k,options(k)]));
 const puce=(k,v,i,x='')=>`<label class="puce" for="r-${k}-${i}"><input type="checkbox" id="r-${k}-${i}" data-k="${k}" data-i="${i}"${ed[k].includes(v)?' checked':''}>${k=='g'&&x?x:esc(valeur(k,v))}</label>`,n=O.g.length;O.g=[...O.g,...GENRES.filter(g=>!O.g.includes(g))];const C=[...new Set([...PAL,ed.c])],suite=['st','ed','f','et'].filter(k=>O[k].length),precis=suite.reduce((a,k)=>a+ed[k].length,0);
 ouvrir(`<form id="fr">${haut(id?'Modifier le rayon':'Nouveau rayon','di-t')}<h3 style="margin-top:0"><label for="r-n" style="font:inherit">Nom</label></h3><input id="r-n" class="champ" maxlength="40" value="${esc(ed.n)}" autocomplete="off" placeholder="Choisis un genre, le nom suit">
<h3 id="r-ct">Couleur</h3><div class="pots" role="radiogroup" aria-labelledby="r-ct">${C.map((c,i)=>`<label style="--c:${c};--t:${encre(c)}"><input type="radio" name="r-c" value="${c}" aria-label="Couleur ${i+1}"${c==ed.c?' checked':''}>${ico('coche')}</label>`).join('')}</div>
<h3>Quels livres y vont ?</h3><p id="r-tout" role="status"></p><div class="genres">${O.g.slice(0,n).map((g,i)=>{const{n,ailleurs}=destin(g);return puce('g',g,i,`<span>${esc(valeur('g',g))}${ailleurs.size&&!n?`<em>déjà dans ${ailleurs.size>1?ailleurs.size+' rayons':esc([...ailleurs.keys()][0])}</em>`:''}</span><small>${n0(n)}</small>`)}).join('')}</div>
<details class="sect"${n?'':' open'}><summary>Autres genres</summary><div class="genres">${O.g.slice(n).map((g,i)=>puce('g',g,i+n)).join('')}</div></details>
<details class="sect"${precis?' open':''}><summary>Plus précis<small>${precis?pl(precis,'règle'):'Style, édition, format, état'}</small></summary><div>${suite.map(k=>`<h3>${CRIT[k]}</h3><div class="puces">${O[k].slice(0,40).map((v,i)=>puce(k,v,i)).join('')}</div>`).join('')}${id&&P.S.sec[0].id!=id&&RA.precis(ed)?`<h3>Priorité</h3><button type="button" data-a="monter" data-v="${id}">Choisir ses livres en premier</button>`:''}</div></details>
${id?`<div class="actions"><button type="button" class="nu-b grave" data-a="supprimer" data-v="${id}">${ico('corbeille')}Supprimer ce rayon</button></div>`:''}<div class="pied"><button class="pri">${id?'Enregistrer':'Créer, puis poser sur les cases'}</button></div></form>`);avis();if(!id&&!tel())$('#r-n').focus()}
/* Où iraient les livres en stock avec les réglages de la fenêtre ? g : seulement ce genre, comme s'il était choisi.
   Un livre déjà rangé à la main, ou pris par un autre rayon, n'est pas compté ici : on dit où il est */
function destin(g){const r=g&&!ed.g.includes(g)?{...ed,g:[...ed.g,g]}:ed,L=ed.id?P.S.sec.map(s=>s.id==ed.id?r:s):[...P.S.sec,r],D=new Set,ailleurs=new Map;let n=0;for(const s of stock.values())if(s.quantite>0)D.add(s.livre_id);
 for(const i of D){const l=livres.get(i),b={l,et:'neuf'};if(!l||l.type=='produit'||g&&(l.genre||RA.CLASSER)!=g)continue;const x=RA.rayonPour(b,L);if(x==r)n++;else if(x&&(g||RA.precis(r)&&RA.va(r,b)))ailleurs.set(x.n,(ailleurs.get(x.n)||0)+1)}return{n,ailleurs}}
const parRayon=M=>[...M].map(([t,q])=>`${n0(q)} dans ${esc(t)}`).join(', ');
const avis=()=>{const{n,ailleurs}=destin(),m=[...ailleurs.values()].reduce((a,q)=>a+q,0);$('#r-tout').innerHTML=`<b>${n?`${pl(n,'livre')} de ton stock ${n>1?'vont':'va'} ici.`:"Aucun livre de ton stock n'ira ici pour l'instant."}</b> ${m?`${pl(m,n?'autre':'livre')} ${m>1?'correspondent, mais sont':'correspond, mais est'} déjà ${ailleurs.size>1?`dans d'autres rayons (${parRayon(ailleurs)})`:`dans ${esc([...ailleurs.keys()][0])}`}.`:RA.precis(ed)?'':'Sans choix, ce rayon prend les livres que les autres ne prennent pas.'}`};
const nomAuto=()=>Object.keys(CRIT).flatMap(k=>ed[k].map(v=>valeur(k,v))).slice(0,2).join(' et ')||'Autres livres';
dia.addEventListener('change',e=>{const{k,i}=e.target.dataset;if(!k)return;const v=O[k][i];ed[k]=e.target.checked?[...ed[k],v]:ed[k].filter(x=>x!=v);$('#r-n').placeholder=nomAuto();avis()});
dia.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!='fr')return;const r={...ed,n:($('#r-n').value.trim()||nomAuto()).slice(0,40),c:$('[name=r-c]:checked').value};dia.close();exiger(()=>{const neuf=!r.id;if(neuf)r.id=Math.max(0,...P.S.sec.map(s=>s.id))+1;faire(S=>{const i=S.sec.findIndex(s=>s.id==r.id);if(i<0)S.sec.push(copie(r));else S.sec[i]=copie(r)},neuf?'':'Rayon enregistré.');if(neuf)pin=r.id;dessiner()})});

/* ---------- Livres sans place : un groupe par raison, un bouton pour corriger ---------- */
const RAISONS=[[p=>p.startsWith('aucune bibli'),r=>r.ext?'Pas de bibliothèque dehors':'Pas de bibliothèque dans le van',r=>r.ext?'Ces livres sont dehors, mais rien ne peut les porter.':'Il faut un meuble pour les ranger.','Ajouter une bibliothèque','meubler'],
 [p=>p=='aucune case libre',()=>'Sans rayon','Aucun rayon ne correspond à leur genre.','Créer les rayons manquants','completer'],[p=>p.startsWith('aucune case'),()=>'Rayon sans case',"Leur rayon existe, mais il n'est posé nulle part.",'Lui trouver des cases','caser'],
 [p=>p.startsWith('trop'),()=>'Trop grands',"Aucune ligne n'est assez haute pour eux.",'Adapter la hauteur des lignes','adapter'],[()=>true,()=>'Rayon plein',"Les cases de leur rayon sont pleines.",'Ranger tout seul','ranger']];
function reste(){const G=new Map;for(const r of manquants()){const i=RAISONS.findIndex(x=>x[0](r.p)),t=RAISONS[i][1](r);if(!G.has(t))G.set(t,[RAISONS[i],[]]);G.get(t)[1].push(r)}
 ouvrir(`${haut('Livres sans place','di-t')}${[...G].map(([t,[x,L]])=>{const M=new Map;for(const r of L){const m=M.get(r.id+r.s)||{...r,n:0};m.n+=r.n;M.set(r.id+r.s,m)}return`<section class="groupe"><header><div><h3>${t}</h3><p>${typeof x[2]=='string'?x[2]:x[2](L[0])}</p></div><button type="button" class="pri" data-a="${x[4]}">${x[3]}</button></header><ul class="nu">${[...M.values()].slice(0,60).map(r=>{const l=livres.get(r.id);return`<li><a href="./#livre=${r.id}">${l?TV.couv(l,36,52):''}<span><b>${esc(r.t)}</b><small>${[l?.auteurs,rayon(r.s)?.n||l?.genre].filter(Boolean).map(esc).join(', ')}</small></span><b>${r.n>1?`${n0(r.n)} ex.`:''}</b></a></li>`}).join('')}</ul></section>`}).join('')||vide('etagere','Tout est rangé','Chaque livre a sa place.')}`)}
/* Après une correction : ce qui a changé, et ce qui manque encore */
const corriger=(fn,mot,neuf)=>{const a=manquants().reduce((a,r)=>a+r.n,0);if(dia.open)dia.close();exiger(()=>{faire(fn);const b=manquants().reduce((a,r)=>a+r.n,0);dire(b?b<a||neuf?`${mot} Il reste ${pl(b,'livre')} sans place.`:`${pl(b,'livre')} toujours sans place.`:mot,'Annuler',annuler)})};
const parGenre=R=>{const M=new Map;for(const r of R)M.set(r[0],(M.get(r[0])||0)+r[1]);return[...M].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr')).map(x=>x[0]).slice(0,30)};/* les plus fournis d'abord : ils se rangent mieux */
const creer=(S,G)=>G.map(g=>{const id=Math.max(0,...S.sec.map(s=>s.id))+1,s={id,n:g,c:PAL.find(c=>!S.sec.some(s=>s.c==c))||PAL[id%PAL.length],g:[g],st:[],ed:[],f:[],et:[],li:[]};S.sec.push(s);return s});

/* ---------- Boutons ---------- */
const A={
 nouveau:()=>editer(),modifier:id=>editer(+id),annuler,finir:()=>{pin=null;dessiner()},oublier:()=>{cherche='';$('#q').value='';dessiner()},place:choisir,exposer,reste,
 aller:id=>plan.querySelector(`[data-f="${id}"]`).scrollIntoView({behavior:'smooth',inline:'start',block:'nearest'}),
 changer:(_,b)=>pop(b,`${P.S.sec.map(s=>`<button type="button" data-a="mettre" data-v="${s.id}" style="--c:${s.c}"><i class="pot"></i>${esc(s.n)}</button>`).join('')}<button type="button" data-a="mettre" data-v="0">${ico('gomme')}Sans rayon</button>${P.S.sec.length?'':`<button type="button" data-a="nouveau">${ico('plus')}Nouveau rayon</button>`}`),
 mettre:s=>{const[o,i,b]=ouverte;dia.close();poser(o,[[i,b]],+s)},
 monter:id=>{dia.close();faire(S=>{const i=S.sec.findIndex(s=>s.id==id);if(i>0)S.sec.unshift(S.sec.splice(i,1)[0])},'Ce rayon choisit ses livres en premier.')},
 supprimer:id=>{const n=rayon(+id).n;dia.close();pin=null;faire(S=>{S.sec=S.sec.filter(s=>s.id!=id)},`Rayon « ${n} » supprimé.`)},
 outils:(_,b)=>pop(b,`<button type="button" data-a="adapter">${ico('regle')}Adapter la hauteur des lignes</button><button type="button" class="grave" data-a="vider">${ico('corbeille')}Vider toutes les cases</button>`),
 vider:()=>ouvrir(`${haut('Vider toutes les cases ?','di-t')}<p>Les rayons restent dans la liste, mais ne sont plus posés nulle part. Le stock ne change pas.</p><div class="pied"><button type="button" data-ferme>Garder</button><button type="button" class="pri grave" data-a="vider2">Vider</button></div>`),
 vider2:()=>{dia.close();faire(S=>{for(const o of S.items)if(o.cs)o.cs=o.cs.map(l=>l.map(()=>0))},'Cases vidées.')},
 genres:()=>{const G=parGenre([...stock.values()].map(s=>[livres.get(s.livre_id),s.quantite]).filter(([l,q])=>l&&l.type!='produit'&&q>0).map(([l,q])=>[l.genre||RA.CLASSER,q]));if(!G.length)return dire('Le stock est vide pour le moment.');corriger((S,R)=>{creer(S,G);R.toutRanger()},`${pl(G.length,'rayon')} en plus.`,1)},
 completer:()=>{const G=parGenre(manquants().filter(r=>!r.s).map(r=>[livres.get(r.id)?.genre||RA.CLASSER,r.n]));corriger((S,R)=>{for(const s of creer(S,G))R.attribuer(s,0)},'Rayons créés.',1)},
 caser:()=>{const I=new Set(manquants().filter(r=>r.p=='aucune case pour ce rayon').map(r=>r.s));corriger((S,R)=>{for(const s of S.sec)if(I.has(s.id))R.attribuer(s,0)},'Cases trouvées.')},
 meubler:()=>{location.href=`van.html#van=${P.ref}&ajouter=biblio`},
 ranger:()=>corriger((S,R)=>R.toutRanger(),'Tout est rangé.'),adapter:()=>corriger((S,R)=>{R.adapter();R.toutRanger()},'Lignes adaptées aux livres.')};
document.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p){const v=+p.dataset.p;pin=pin===v?null:v;return dessiner()}const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.v,b)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&pin!==null&&!dia.open){vise=null;pin=null;dessiner()}if((e.ctrlKey||e.metaKey)&&e.key=='z'&&!dia.open&&!/INPUT|SELECT/.test(document.activeElement.tagName)){e.preventDefault();annuler()}});
$('#ref').onchange=e=>{pile=[];pin=null;P.ref=e.target.value};let tq;$('#q').oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{cherche=e.target.value.trim();dessiner();const b=$('.bulle'),r=b?.getBoundingClientRect();if(r&&(r.top<60||r.bottom>innerHeight-60||r.left<0||r.right>innerWidth))b.scrollIntoView({block:'center',inline:'center'})},150)};
let large=innerWidth;addEventListener('resize',()=>{if(innerWidth!=large){large=innerWidth;dessiner()}});
TV.on('plan',dessiner);TV.on('enregistre',e=>etat=e);
const i=location.hash.match(/livre=([\w-]+)/)?.[1];if(i)cherche='='+i;
TV.charger().then(()=>{if(i)requestAnimationFrame(()=>$('.trouve')?.scrollIntoView({block:'center'}))});
window.__rayons={get pin(){return pin},get etat(){return etat},P};
})();
