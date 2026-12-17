/* Page Rayons : mise en rayon vue de face. On prend une couleur, on glisse sur les cases. */
(()=>{
'use strict';
const{$,esc,n0,pl,dire,encre,exiger,livres,stock,GENRES,ico}=TV,P=TV.plans,RA=P.RA,{ZONES,zone,FORM,ETA,CRIT,PAL,etals}=RA;TV.tete('rayons');
let pin=null,pile=[],cherche='',vise=null,etat='',sans=0;const dia=$('#dia'),plan=$('#plan');TV.fermable(dia);
const copie=x=>JSON.parse(JSON.stringify(x)),meuble=id=>P.S.items.find(o=>o.id==id),rayon=id=>P.S.sec.find(s=>s.id==id),nom=o=>`${o.n}`;
/* Toute modification passe ici : elle peut être annulée, puis part dans la base */
const photo=()=>copie({sec:P.S.sec,I:P.S.items.map(({id,cs,lv,m,av})=>({id,cs,lv,m,av}))});
function faire(fn,mot){exiger(()=>{pile.push(photo());if(pile.length>40)pile.shift();P.modifier(fn);if(mot)dire(mot,'Annuler',annuler)})}
function annuler(){const a=pile.pop();if(!a)return;P.modifier(S=>{S.sec=copie(a.sec);for(const{id,...v}of a.I){const o=S.items.find(o=>o.id==id);if(o)for(const k in v)if(v[k]!==undefined)o[k]=copie(v[k])}})}

/* ---------- Dessin ---------- */
const tel=()=>innerWidth<641,echelle=o=>Math.max(tel()?2.5:1.2,Math.min(3.6,(Math.min(innerWidth,1280)-(innerWidth<641?28:50))/o.w,Math.max(2.5,(innerHeight-290)/o.h)));
const teinte=(id,c)=>{let h=0;for(const x of id)h=(h*31+x.charCodeAt(0))>>>0;return`color-mix(in srgb,${c} ${62+h%5*9}%,${h%3?'#fff':'#10242c'})`};
function trouves(){if(!cherche)return null;return new Set(cherche[0]=='='?[cherche.slice(1)]:TV.trouver(cherche,[...livres.values()]).L.map(l=>l.id))}
function biblio(o,T){const K=P.RG.par[o.id]?.cases||[],k0=echelle(o),N=K.reduce((a,k)=>a+k.mis.reduce((a,m)=>a+m.n,0),0),M=K.reduce((a,k)=>a+k.encore,N);
 return`<figure><div class="glisse"><div class="meuble" data-o="${o.id}" style="--bois:${o.c};width:${o.w*k0}px;height:${o.h*k0}px">${[...K].sort((a,b)=>b.i-a.i||a.b-b.b).map(k=>{const s=rayon(k.s),n=k.mis.reduce((a,m)=>a+m.n,0),larg=(o.w-(o.b+1)*o.e)/o.b,devant=Math.max(...k.sg.map(g=>g.z)),ici=T&&k.mis.some(m=>T.has(m.b.l.id)),c=s?s.c:'#c9a77a';
  return`<button type="button" class="case${s?' r':''}${ici?' trouve':''}" data-c="${k.i}-${k.b}" style="left:${(k.x+o.w/2)*k0}px;bottom:${k.y*k0}px;width:${larg*k0}px;height:${k.h*k0}px;--c:${c};--t:${encre(c)}" aria-label="${esc(nom(o))}, ligne ${k.i+1}, colonne ${k.b+1} : ${s?esc(s.n):'sans rayon'}, ${n0(n)} sur ${n0(n+k.encore)}">${k.mis.filter(m=>m.z==devant).map(m=>`<span class="dos" style="left:${(m.x-k.x)*k0}px;width:${m.n*m.b.e*k0}px;height:${Math.max(4,m.b.h*k0-20)}px;--e:${(m.b.e*k0).toFixed(2)}px;--d:${teinte(m.b.l.id,c)}"></span>`).join('')}<span class="etiq"><b>${s?esc(s.n):''}</b><span>${n0(n)}/${n0(n+k.encore)}</span></span>${s?'<i class="poignee"></i>':''}</button>`}).join('')}</div></div><figcaption><b>${esc(nom(o))}</b> ${n0(N)} sur ${n0(M)} livres</figcaption></figure>`}
function presentoir(o,T){const{k,m}=etals(o),k0=Math.min(3.4,echelle(o)),c=Math.max(44,Math.floor((o.w*k0-20-(m-1)*8)/m)),h=Math.round(c*1.45);let n=0;
 const cases=Array.from({length:k*m},(_,i)=>{const l=livres.get(o.av?.[i]);if(l)n++;return`<button type="button" class="place-av${l?' garni':''}${l&&T?.has(l.id)?' trouve':''}" data-a="place" data-v="${o.id}-${i}" style="height:${h}px" aria-label="${l?esc(l.titre):`Place ${i+1} libre, choisir un livre`}">${l?TV.couv(l,c,h):ico('plus')}</button>`}).join('');
 return`<figure><div class="etal" style="--bois:${o.c};grid-template-columns:repeat(${m},${c}px)">${cases}</div><figcaption><b>${esc(nom(o))}</b> ${n0(n)} sur ${k*m} mis en avant</figcaption></figure>`}
function dessiner(){if(!P.pret||vise)return;const S=P.S,RG=P.RG,T=trouves(),foc=document.activeElement?.closest?.('.case'),cle=foc&&[foc.parentNode.dataset.o,foc.dataset.c];
 $('#ref').innerHTML=[...P.V.values()].map(v=>`<option value="${v.id}"${v.id==P.ref?' selected':''}>${v.id}. ${esc(v.nom)}</option>`).join('');
 const range=RG.van.ok+RG.ext.ok,enc=Object.values(RG.sec).reduce((a,r)=>a+r.cap.encore,RG.libre.encore);$('#bilan').innerHTML=`<b>${pl(range,'livre')}</b> en rayon, encore ${n0(enc)} places`;
 document.body.classList.toggle('pose',pin!==null);plan.classList.toggle('cherche',!!T);
 const reste=manquants(),nb=reste.reduce((a,r)=>a+r.n,0);let h=T?`<p class="mode" role="status">${T.size?resume(T):'Aucun livre trouvé.'} <button type="button" data-a="oublier">Effacer</button></p>`:'';sans=nb;
 for(const[z,t]of[['van','Dans le van'],['pg',ZONES.pg],['pd',ZONES.pd],['ext',ZONES.ext]]){const I=S.items.filter(o=>zone(o)==z&&(o.t=='biblio'||o.t=='present')).sort((a,b)=>(a.t=='present')-(b.t=='present'));if(I.length)h+=`<h2>${t}</h2><div class="meubles">${I.map(o=>o.t=='biblio'?biblio(o,T):presentoir(o,T)).join('')}</div>`}
 if(!S.items.some(o=>o.t=='biblio'))h+=`<p class="vide">Ce van n'a pas de bibliothèque. <a class="bouton pri" href="van.html#van=${P.ref}">L'aménager en 3D</a></p>`;
 if(!S.items.some(o=>o.t=='present'))h+=`<h2>Présentoirs</h2><p><a class="bouton" href="van.html#van=${P.ref}&ajouter=present">Ajouter un présentoir</a></p>`;
 plan.innerHTML=h;palette();if(cle)plan.querySelector(`[data-o="${cle[0]}"] [data-c="${cle[1]}"]`)?.focus({preventScroll:true})}
function resume(T){let n=0;for(const id of T)for(const p of P.ou.get(id)||[])n+=p.n;const av=P.S.items.flatMap(o=>o.av||[]).filter(i=>T.has(i)).length;return`${T.size==1?`« ${esc(livres.get([...T][0])?.titre)} » : `:''}${n||av?`${pl(n+av,'exemplaire')} dans ce van`:'pas en rayon'}.`}
const manquants=()=>[...P.RG.van.reste,...P.RG.ext.reste,...Object.values(P.RG.sec).flatMap(r=>r.reste)];
function palette(){const z=$('#palette'),S=P.S,s=pin?rayon(pin):null;if(pin&&!s)pin=null;const x=$('.encres',z)?.scrollLeft||0,f=document.activeElement?.dataset?.p;
 z.innerHTML=`<div class="encres">${S.sec.map(s=>{const R=P.RG.sec[s.id];return`<button type="button" data-p="${s.id}" aria-pressed="${pin==s.id}" style="--c:${s.c};--t:${encre(s.c)}"><i class="pot"></i>${esc(s.n)} <small>${n0(R.ok)}/${n0(R.ok+R.cap.encore)}</small></button>`}).join('')}${S.sec.length?`<button type="button" data-p="0" aria-pressed="${pin===0}">${ico('gomme')}Gomme</button>`:''}<button type="button" data-a="nouveau">${ico('plus')}Rayon</button><span class="droite">${pile.length?`<button type="button" data-a="annuler">${ico('retour')}Annuler</button>`:''}<button type="button" data-a="outils">${ico('outils')}Outils</button></span></div>
<p class="mode">${pin===null?S.sec.length?'Choisis un rayon, puis glisse sur les cases.':'Crée un rayon, puis glisse sur les cases pour le poser.':`${pin?`<b>${esc(s.n)}</b> : glisse sur les cases à remplir.`:'<b>Gomme</b> : glisse sur les cases à libérer.'}${pin?` <button type="button" data-a="modifier" data-v="${pin}">Modifier ce rayon</button>`:''} <button type="button" data-a="finir">Terminer</button>`}${sans?` <button type="button" class="alerte" data-a="reste">${pl(sans,'livre')} sans place</button>`:''} <span class="mut" role="status">${etat}</span></p>`;
 const e=$('.encres',z);e.scrollLeft=x;if(f!==undefined)z.querySelector(`[data-p="${f}"]`)?.focus({preventScroll:true})}

/* ---------- Glisser pour remplir ---------- */
const coord=c=>c.dataset.c.split('-').map(Number);
function zoneVisee(){const[a,b]=[vise.de,vise.a],L=[];for(let i=Math.min(a[0],b[0]);i<=Math.max(a[0],b[0]);i++)for(let j=Math.min(a[1],b[1]);j<=Math.max(a[1],b[1]);j++)L.push([i,j]);return L}
function apercu(){const L=new Set(zoneVisee().map(x=>x.join('-')));for(const c of vise.m.querySelectorAll('.case')){c.classList.toggle('vise',L.has(c.dataset.c));c.style.setProperty('--v',vise.s?rayon(vise.s).c:vise.m.style.getPropertyValue('--bois'))}}
function poser(o,L,s){faire(S=>{const q=S.items.find(q=>q.id==o);if(!q?.cs)return;q.cs=q.cs.map(l=>[...l]);for(const[i,b]of L)if(q.cs[i]?.[b]!==undefined)q.cs[i][b]=s})}
let avale=false;
plan.addEventListener('pointerdown',e=>{const c=e.target.closest('.case');avale=false;if(!c||e.button)return;const[i,b]=coord(c),o=+c.parentNode.dataset.o,deja=meuble(o).cs[i][b],poignee=e.target.classList.contains('poignee');
 const s=pin!==null?pin:(poignee||e.pointerType=='mouse')&&deja?deja:null;if(s===null)return;vise={m:c.parentNode,o,s,de:[i,b],a:[i,b],deja,bouge:false};if(pin!==null||poignee)e.preventDefault();if(pin!==null)apercu()});
addEventListener('pointermove',e=>{if(!vise)return;const bord=e.clientY>innerHeight-(innerWidth<641?90:40)?14:e.clientY<$('#palette').getBoundingClientRect().bottom+20?-14:0;if(bord)scrollBy(0,bord);const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.case');if(!c||c.parentNode!=vise.m)return;const a=coord(c);if(a.join()==vise.a.join())return;vise.a=a;vise.bouge=true;apercu()});
addEventListener('pointerup',()=>{if(!vise)return;const v=vise;vise=null;if(pin===null&&!v.bouge)return;avale=true;setTimeout(()=>avale=false,50);const L=v.bouge?null:[v.de];vise=v;const Z=L||zoneVisee();vise=null;poser(v.o,Z,!v.bouge&&v.deja==v.s?0:v.s);dessiner()});
addEventListener('pointercancel',()=>{vise=null;dessiner()});
plan.addEventListener('click',e=>{const c=e.target.closest('.case');if(!c||avale)return;const o=+c.parentNode.dataset.o,[i,b]=coord(c);if(pin!==null){poser(o,[[i,b]],meuble(o).cs[i][b]==pin?0:pin)}else voirCase(o,i,b)});

/* ---------- Fenêtres ---------- */
const ouvrir=h=>{dia.innerHTML=h;if(!dia.open)dia.showModal();dia.scrollTop=0},fermer='<button type="button" data-a="fermer">Fermer</button>';
const ligne=(l,n,a)=>`<li>${a||`<a href="./#livre=${l.id}">`}${TV.couv(l,40,56)}<span><b>${esc(l.titre)}</b><span>${esc(l.auteurs||'')}${n>1?`, ${n0(n)} exemplaires`:''}</span></span>${a?'</button>':'</a>'}</li>`;
let ouverte=null;
function voirCase(o,i,b){ouverte=[o,i,b];const q=meuble(o),k=P.RG.par[o].cases.find(k=>k.i==i&&k.b==b),L=new Map;for(const m of k.mis)L.set(m.b.l.id,(L.get(m.b.l.id)||0)+m.n);
 ouvrir(`<h2 id="di-t">${k.s?esc(rayon(k.s).n):'Case sans rayon'}</h2><p>${esc(nom(q))}, ligne ${i+1}, colonne ${b+1}. Encore ${n0(k.encore)} places.</p>${P.S.sec.length?`<div class="puces" role="group" aria-label="Rayon de cette case">${P.S.sec.map(s=>`<button type="button" data-a="mettre" data-v="${s.id}" aria-pressed="${k.s==s.id}" style="--c:${s.c};--t:${encre(s.c)}"><i class="pot"></i>${esc(s.n)}</button>`).join('')}<button type="button" data-a="mettre" data-v="0" aria-pressed="${!k.s}">Aucun</button></div>`:''}<h3>${L.size?'De gauche à droite':'Case vide'}</h3><ul class="fil">${[...L].map(([id,n])=>ligne(livres.get(id),n)).join('')}</ul><div class="actions">${fermer}</div>`)}
/* Présentoir : choisir le livre d'une place */
let place=null;
function choisir(v){const[o,i]=v.split('-').map(Number),l=livres.get(meuble(o).av?.[i]);place=[o,i];
 ouvrir(`<h2 id="di-t">${l?'Livre mis en avant':'Mettre un livre en avant'}</h2>${l?`<ul class="fil">${ligne(l,1)}</ul><div class="actions"><button type="button" data-a="exposer" data-v="">Retirer du présentoir</button></div><h3>Le remplacer par</h3>`:''}<label for="ch">Titre ou auteur<input id="ch" type="search" autocomplete="off"></label><ul class="fil" id="ch-l"></ul><div class="actions">${fermer}</div>`);proposer();if(!l)$('#ch').focus()}
function proposer(){const ext=meuble(place[0]).zo=='ext',D=new Map;for(const s of stock.values())if(s.quantite>0&&(s.lieu!='van')==ext)D.set(s.livre_id,(D.get(s.livre_id)||0)+s.quantite);const L=TV.trouver($('#ch').value,[...D.keys()].map(i=>livres.get(i)).filter(l=>l&&l.type!='produit')).L.slice(0,12);
 $('#ch-l').innerHTML=L.map(l=>ligne(l,D.get(l.id),`<button type="button" data-a="exposer" data-v="${l.id}">`)).join('')||`<li><div>${D.size?'Aucun livre trouvé.':ext?'Aucun livre dehors.':'Aucun livre dans le van.'}</div></li>`}
dia.addEventListener('input',e=>{if(e.target.id=='ch')proposer()});
const exposer=id=>{const[o,i]=place;dia.close();faire(S=>{const q=S.items.find(q=>q.id==o);if(!q)return;const{k,m}=etals(q);q.av=Array.from({length:k*m},(_,j)=>j==i?id||null:q.av?.[j]||null)},id?`Mis en avant : ${livres.get(id).titre}.`:'Retiré du présentoir.')};

/* ---------- Rayon : créer, modifier ---------- */
const valeur=(k,v)=>k=='f'?FORM[v]:k=='et'?ETA[v]:v,cles={g:l=>[l.genre||RA.CLASSER],st:l=>l.styles||[],ed:l=>l.editeur?[l.editeur]:[]};
let ed=null,O={};
function options(k){if(k=='f')return Object.keys(FORM);if(k=='et')return Object.keys(ETA);const M=new Map(ed[k].map(v=>[v,0]));for(const l of livres.values())if(l.type!='produit')for(const v of cles[k](l))M.set(v,(M.get(v)||0)+1);return[...M].sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function editer(id){const libre=PAL.find(c=>!P.S.sec.some(s=>s.c==c))||PAL[0];ed=id?copie(rayon(id)):{id:0,n:'',c:libre,g:[],st:[],ed:[],f:[],et:[],li:[]};O=Object.fromEntries(Object.keys(CRIT).map(k=>[k,options(k)]));
 const puces=(k,L,d=0)=>`<div class="puces">${L.map((v,i)=>`<label for="r-${k}-${i+d}"><input type="checkbox" id="r-${k}-${i+d}" data-k="${k}" data-i="${i+d}"${ed[k].includes(v)?' checked':''}>${esc(valeur(k,v))}</label>`).join('')}</div>`,autres=GENRES.filter(g=>!O.g.includes(g)),n=O.g.length;O.g=[...O.g,...autres];
 const suite=['st','ed','f','et'].filter(k=>O[k].length);
 ouvrir(`<h2 id="di-t">${id?'Modifier le rayon':'Nouveau rayon'}</h2><form id="fr"><div class="g2" style="grid-template-columns:minmax(0,1fr) 90px"><label for="r-n">Nom<input id="r-n" maxlength="40" value="${esc(ed.n)}" autocomplete="off"></label><label for="r-c">Couleur<input id="r-c" type="color" value="${ed.c}"></label></div>
<h3>Quels livres y vont ?</h3>${n?puces('g',O.g.slice(0,n)):''}<details${n?'':' open'}><summary>Autres genres</summary>${puces('g',autres,n)}</details><details${suite.some(k=>ed[k].length)?' open':''}><summary>Préciser</summary>${suite.map(k=>`<h3>${CRIT[k]}</h3>${puces(k,O[k].slice(0,40))}`).join('')}</details>
<div class="actions collant"><button class="pri">${id?'Enregistrer':'Créer le rayon'}</button>${fermer}</div></form>${id?`<div class="actions">${P.S.sec[0].id!=id?`<button type="button" data-a="monter" data-v="${id}">Rendre prioritaire</button>`:''}<button type="button" data-a="supprimer" data-v="${id}">Supprimer ce rayon</button></div>`:''}`);if(!id)$('#r-n').focus()}
const auto=()=>Object.keys(CRIT).flatMap(k=>ed[k].map(v=>valeur(k,v))).slice(0,2).join(' et ')||'Autres livres';
dia.addEventListener('change',e=>{const{k,i}=e.target.dataset;if(!k)return;const v=O[k][i];ed[k]=e.target.checked?[...ed[k],v]:ed[k].filter(x=>x!=v);$('#r-n').placeholder=auto()});
dia.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!='fr')return;const r={...ed,n:($('#r-n').value.trim()||auto()).slice(0,40),c:$('#r-c').value};dia.close();exiger(()=>{const neuf=!r.id;if(neuf)r.id=Math.max(0,...P.S.sec.map(s=>s.id))+1;faire(S=>{const i=S.sec.findIndex(s=>s.id==r.id);if(i<0)S.sec.push(copie(r));else S.sec[i]=copie(r)});if(neuf)pin=r.id;dessiner()})});

/* ---------- Boutons ---------- */
const A={
 nouveau:()=>editer(),modifier:id=>editer(+id),annuler,finir:()=>{pin=null;dessiner()},fermer:()=>dia.close(),oublier:()=>{cherche='';$('#q').value='';dessiner()},place:choisir,exposer,
 mettre:s=>{const[o,i,b]=ouverte;dia.close();poser(o,[[i,b]],+s)},
 monter:id=>{dia.close();faire(S=>{const i=S.sec.findIndex(s=>s.id==id);if(i>0)S.sec.unshift(S.sec.splice(i,1)[0])},'Rayon prioritaire : il choisit ses livres en premier.')},
 supprimer:id=>{const n=rayon(+id).n;dia.close();pin=null;faire(S=>{S.sec=S.sec.filter(s=>s.id!=id)},`Rayon « ${n} » supprimé.`)},
 reste:()=>ouvrir(`<h2 id="di-t">Livres sans place</h2><ul class="fil">${manquants().slice(0,100).map(r=>`<li><a href="./#livre=${r.id}"><span><b>${esc(r.t)}</b><span>${r.n>1?n0(r.n)+' exemplaires, ':''}${rayon(r.s)?esc(rayon(r.s).n)+', ':''}${r.p}${r.ext&&!r.p.includes('dehors')?', dehors':''}</span></span></a></li>`).join('')}</ul><div class="actions">${manquants().some(r=>r.p.startsWith('trop'))?'<button type="button" class="pri" data-a="adapter">Adapter la hauteur des lignes</button>':'<button type="button" class="pri" data-a="ranger">Tout ranger automatiquement</button>'}${fermer}</div>`),
 outils:()=>ouvrir(`<h2 id="di-t">Outils</h2><div class="grands">${P.S.sec.length?'':'<button type="button" data-a="genres"><span>Un rayon par genre<small>Créés et rangés d\'après le stock.</small></span></button>'}<button type="button" data-a="ranger"><span>Tout ranger automatiquement<small>Redistribue les cases selon les livres en stock.</small></span></button><button type="button" data-a="adapter"><span>Adapter la hauteur des lignes<small>Selon la taille des livres en stock.</small></span></button><button type="button" data-a="vider"><span>Vider toutes les cases</span></button></div><div class="actions">${fermer}</div>`),
 genres:()=>{dia.close();const M=new Map;for(const s of stock.values()){const l=livres.get(s.livre_id);if(l&&l.type!='produit'&&s.quantite>0)M.set(l.genre||RA.CLASSER,(M.get(l.genre||RA.CLASSER)||0)+s.quantite)}const G=[...M].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr')).map(x=>x[0]).slice(0,30);/* les plus fournis d'abord : ils se rangent mieux */if(!G.length)return dire('Le stock est vide pour le moment.');faire((S,R)=>{G.forEach((g,i)=>S.sec.push({id:i+1,n:g,c:PAL[i%PAL.length],g:[g],st:[],ed:[],f:[],et:[],li:[]}));R.toutRanger()},`${pl(G.length,'rayon')} en plus.`)},
 ranger:()=>{dia.close();faire((S,R)=>R.toutRanger(),'Livres rangés.')},adapter:()=>{dia.close();faire((S,R)=>{R.adapter();R.toutRanger()},'Lignes adaptées aux livres.')},
 vider:()=>{dia.close();faire(S=>{for(const o of S.items)if(o.cs)o.cs=o.cs.map(l=>l.map(()=>0))},'Cases vidées.')}};
document.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p){const v=+p.dataset.p;pin=pin===v?null:v;return dessiner()}const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.v)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&pin!==null&&!dia.open){vise=null;pin=null;dessiner()}if((e.ctrlKey||e.metaKey)&&e.key=='z'&&!dia.open&&!/INPUT|SELECT/.test(document.activeElement.tagName)){e.preventDefault();annuler()}});
$('#ref').onchange=e=>{pile=[];pin=null;P.ref=e.target.value};let tq;$('#q').oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{cherche=e.target.value.trim();dessiner()},150)};
let large=innerWidth;addEventListener('resize',()=>{if(innerWidth!=large){large=innerWidth;dessiner()}});
TV.on('plan',dessiner);TV.on('enregistre',e=>{etat=e=='ok'?'Enregistré':e=='erreur'?'Pas encore enregistré':'Enregistrement…';const s=$('#palette [role=status]');if(s)s.textContent=etat});
const i=location.hash.match(/livre=([\w-]+)/)?.[1];if(i)cherche='='+i;
TV.charger().then(()=>{if(i)requestAnimationFrame(()=>$('.trouve')?.scrollIntoView({block:'center'}))});
window.__rayons={get pin(){return pin},P};
})();
