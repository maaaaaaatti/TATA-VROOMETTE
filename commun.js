/* TATA VROOMETTE : ce que les deux pages partagent (base, session, livres, outils) */
const TV=(()=>{
'use strict';
// Adresse et clé PUBLIQUES du projet Supabase : seules, elles permettent de lire, pas de modifier.
// Pour modifier, il faut le compte d'équipe ; ce sont les règles de la base qui le vérifient.
const sb=supabase.createClient('https://kycqyxdfskqdpygmobbk.supabase.co','sb_publishable_PhgjRFdD2impbrhWUUREKA_43Dll_Xm');

/* ---------- Petits outils ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n0=v=>Math.round(v).toLocaleString('fr-FR'),nf=v=>(Math.round(v*10)/10).toLocaleString('fr-FR');
const euro=c=>c==null?'':(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
/* Encre la plus lisible sur une couleur (contraste WCAG), et nuance qui garde ce contraste */
const rvb=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),lum=c=>rvb(c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const encre=c=>1.05/(lum(c)+.05)>(lum(c)+.05)/(lum('#10242c')+.05)?'#fff':'#10242c',nuance=(c,k)=>{const v=encre(c)=='#fff'?0:255;return'#'+rvb(c).map(x=>Math.round(x+(v-x)*k).toString(16).padStart(2,'0')).join('')};
const cents=s=>{s=String(s).replace(/[\s€]/g,'').replace(',','.');if(!s)return null;const n=Math.round(parseFloat(s)*100);return/^\d*\.?\d*$/.test(s)&&Number.isFinite(n)?n:NaN};
/* Prix TTC en centimes ; hors taxe à 5,5 % ; prix d'achat selon la remise retenue */
const ht=(c,tva)=>c/(1+(+(tva??5.5))/100),remise=(v,t)=>Math.round(v*(100-t)/100),taux=()=>{try{return+localStorage.getItem('tv-remise')||35}catch(e){return 35}};
/* Couleurs d'une variable de theme.css : [claire, sombre, …] */
const theme=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).match(/#[0-9a-f]{6}\b/gi)||[];
const FOND=theme('soft');
/* Couleur d'un rayon utilisable pour du texte : foncée sur fond clair, éclaircie sur fond sombre (contraste 4,5) */
const lisible=c=>{const va=(fond,vers)=>{let k=0,x=c;const L=lum(fond);for(;k<1;k+=.06){x='#'+rvb(c).map(v=>Math.round(v+(vers-v)*k).toString(16).padStart(2,'0')).join('');const l=lum(x);if((Math.max(l,L)+.05)/(Math.min(l,L)+.05)>=4.6)break}return x};return`light-dark(${va(FOND[0]||'#e6f3f8',0)},${va(FOND[1]||FOND[0]||'#173440',255)})`};
const pl=(n,mot)=>`${n0(n)} ${n>=2||n<=-2?mot.replace(/\S+/g,m=>/[sx]$/.test(m)?m:m+'s'):mot}`;
const motif=e=>{const m=String(e?.message||e||'');return /fetch|network|load failed|abort/i.test(m)?'La base ne répond pas. Vérifie la connexion et réessaie.':e?.code=='42501'||/row-level|Réservé|JWT/i.test(m)?"Connecte-toi avec le compte d'équipe pour modifier.":/stock_quantite/.test(m)?"Il n'y a pas assez d'exemplaires.":m||'Erreur inconnue.'};

const GENRES=['Architecture','Arts','BD','Biographies','Cinéma et spectacles','Critique littéraire','Cuisine et vie pratique','Droit','Économie','Éducation','Ésotérisme','Essais et récits','Généralités','Histoire','Informatique','Jeunesse','Langues','Littérature','Manga','Musique','Nature et jardin','Philosophie','Photographie','Poésie','Policier','Politique','Presse et médias','Psychologie','Religions','Roman','Santé','Science-fiction et fantasy','Sciences','Sciences sociales','Sports et jeux','Techniques','Théâtre','Voyages et géographie'];

/* ---------- Messages ---------- */
let mt;
function dire(texte,bouton,fn){
 let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status')}
 t.textContent='';($('dialog[open]')||document.body).append(t);
 requestAnimationFrame(()=>{t.textContent=texte;if(bouton){const b=document.createElement('button');b.type='button';b.textContent=bouton;b.onclick=()=>{t.remove();fn()};t.append(b)}});
 clearTimeout(mt);mt=setTimeout(()=>t.remove(),bouton?9000:5000)}

/* ---------- Événements entre les fichiers ---------- */
const ecoute={},on=(e,f)=>(ecoute[e]||=[]).push(f),emettre=(e,x)=>(ecoute[e]||[]).forEach(f=>f(x));

/* ---------- Session : un compte d'équipe, partagé (se déconnecter ne touche que cet appareil) ---------- */
let equipe=false,apres=null;
function compte(){const c=$('.tete .compte');if(c)c.innerHTML=equipe?'<button type="button" id="sortir" aria-label="Se déconnecter">Se déconnecter</button>':'<button type="button" id="entrer">Se connecter</button>'}
async function verifier(s){let ok=false;if(s){const{data,error}=await sb.rpc('est_equipe');if(error&&!error.code){setTimeout(async()=>verifier((await sb.auth.getSession()).data.session),4000);return}ok=data===true}
 if(ok===equipe)return;equipe=ok;compte();if(ok)chargerPrive();else prive.clear();emettre('session',ok);const f=apres;apres=null;if(ok&&f)f()}
sb.auth.onAuthStateChange((e,s)=>{if(e!='TOKEN_REFRESHED')setTimeout(verifier,0,s)});
function connexion(fn){apres=fn||null;let d=$('#dconnexion');
 if(!d){d=document.createElement('dialog');d.id='dconnexion';d.setAttribute('aria-labelledby','dco-t');
  d.innerHTML=`<form><h2 id="dco-t">Se connecter</h2><p>Le compte d'équipe permet de modifier les vans et le stock. Sans lui, tout reste consultable.</p>
<label for="dco-m" style="margin-top:var(--s6)">Adresse e-mail<input id="dco-m" type="email" autocomplete="username" required></label>
<label for="dco-p" style="margin-top:var(--s5)">Mot de passe<input id="dco-p" type="password" autocomplete="current-password" required></label>
<label class="ck" for="dco-v"><input id="dco-v" type="checkbox">Afficher le mot de passe</label>
<p class="alerte" id="dco-e" role="alert"></p><div class="actions"><button class="pri">Se connecter</button><button type="button" id="dco-x">Annuler</button></div></form>`;
  document.body.append(d);$('#dco-v').onchange=e=>$('#dco-p').type=e.target.checked?'text':'password';$('#dco-x').onclick=()=>d.close();d.onclose=()=>{$('#dco-p').value=''};
  $('form',d).onsubmit=async e=>{e.preventDefault();const b=$('.pri',d),err=$('#dco-e');b.disabled=true;err.textContent='';
   const{error}=await sb.auth.signInWithPassword({email:$('#dco-m').value.trim(),password:$('#dco-p').value});
   if(error)err.textContent=/invalid login/i.test(error.message)?'Adresse ou mot de passe incorrect.':/not confirmed/i.test(error.message)?"Ce compte n'est pas confirmé dans Supabase.":motif(error);
   else{const{data,error:x}=await sb.rpc('est_equipe');if(data===true)d.close();else{err.textContent=x?motif(x):"Ce compte existe, mais il n'est pas encore ajouté à l'équipe.";await sb.auth.signOut({scope:'local'})}}
   b.disabled=false}}
 d.showModal()}
const exiger=fn=>equipe?fn():connexion(fn);
const ICO={stock:'<path d="M4 4h4v16H4zM8 6h4v14H8zM13.2 6.6l3.8-1 3.6 13.6-3.8 1z"/>',rayons:'<path d="M3 4h18v16H3zM3 12h18M10 4v8M15 12v8"/>',van:'<path d="M2 6h12l4 5 4 1v5h-3M2 6v11h2M9 17h5M14 6v6h5"/><circle cx="6.5" cy="17.5" r="2.2"/><circle cx="16.5" cy="17.5" r="2.2"/>',ventes:'<path d="M5 3h14v18l-2.4-1.6L14.3 21 12 19.4 9.7 21 7.4 19.4 5 21zM9 8h6M9 12h6"/>',plus:'<path d="M12 5v14M5 12h14"/>',scan:'<path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M7 8v8M10.5 8v8M13.5 8v8M17 8v8"/>',filtre:'<path d="M3 6h18M6 12h12M10 18h4"/>',outils:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',gomme:'<path d="M8 20h12M4.5 14.500l9-9 6 6L12 19H8z"/>',retour:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10"/>',etoile:'<path d="M12 3.500l2.6 5.4 5.9.8-4.3 4.1 1 5.900L12 16.900l-5.2 2.8 1-5.900L3.5 9.700l5.9-.8z"/>'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
function tete(page){const h=$('.tete'),a=(p,u,t)=>`<a href="${u}"${p==page?' aria-current="page"':''}>${ico(p)}<span>${t}</span></a>`;
 h.innerHTML=`<a class="saut" href="#contenu">Aller au contenu</a><a class="marque" href="./">MAMA VROOMETTE</a><nav aria-label="Pages">${a('stock','./','Stock')}${a('rayons','rayons.html','Rayons')}${a('van','van.html','Van 3D')}${a('ventes','ventes.html','Ventes')}</nav><div class="compte"></div>`;
 compte();h.addEventListener('click',e=>{if(e.target.id=='entrer')connexion();if(e.target.id=='sortir')sb.auth.signOut({scope:'local'})})}
/* Une fenêtre se ferme d'un clic à côté, mais jamais quand on sélectionne du texte en débordant */
function fermable(d){let hors=false;const dehors=e=>{const r=d.getBoundingClientRect();return e.target==d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};d.addEventListener('pointerdown',e=>hors=dehors(e));d.addEventListener('click',e=>{if(hors&&dehors(e))d.close()})}

/* ---------- Recherche tolérante : fautes de frappe, titres incomplets, mots collés ou en trop ---------- */
const VIDES=new Set('le la les l de des du d un une et en au aux'.split(' '));
/* Nombre de fautes entre ce qui est tapé et le début d'un mot (deux lettres inversées comptent pour une) */
function fautes(a,b){const n=a.length,m=Math.min(b.length,n+2);let pp,p=Array.from({length:m+1},(_,j)=>j);
 for(let i=1;i<=n;i++){const c=[i];for(let j=1;j<=m;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v}pp=p;p=c}return Math.min(...p)}
function note(w,m){if(m==w)return 0;if(m.startsWith(w))return 1;const n=w.length;if(n>2&&m.includes(w))return 2;if(n<4||/\d/.test(w)||n<6&&w[0]!=m[0]||m.length<n-2)return 99;const f=fautes(w,m);return f<=(n>6?2:1)?2+2*f:99}
/* Renvoie les livres trouvés, du plus proche au plus éloigné ; approx dit qu'il n'y a rien d'exact */
function trouver(q,L,livre=x=>x){const T=norm(q).split(' ').filter(Boolean),U=T.filter(w=>!VIDES.has(w)),M=U.length?U:T;if(!M.length)return{L:[...L],approx:false,vide:true};
 const memo=M.map(()=>new Map),colle=M.join(''),R=[];
 for(const x of L){const l=livre(x);let s=0,absent=0,faute=0;M.forEach((w,i)=>{let b=99;for(const m of l.mots){let v=memo[i].get(m);if(v===undefined)memo[i].set(m,v=note(w,m));if(v<b&&!(b=v))break}if(b==99&&w.length>4&&l.colle.includes(w))b=2;if(b==99)absent++;else{s+=b;if(b>2)faute++}});
  if(absent&&colle.length>4&&l.colle.includes(colle)){absent=0;s=2}if(absent>(M.length>2?1:0))continue;const c=l.colle;R.push({x,s:s+absent*8-(c.startsWith(colle)?1:0)+Math.min(1,Math.max(0,c.length-colle.length)/40),net:!absent&&!faute})}
 const net=R.filter(r=>r.net);return{L:(net.length?net:R).sort((a,b)=>a.s-b.s).map(r=>r.x),approx:!net.length&&R.length>0}}

/* ---------- Nouvelle version du site : un onglet resté ouvert garde l'ancienne, on le signale ---------- */
const version=t=>+(t.match(/commun\.js\?v=(\d+)/)?.[1]||0),ici=version(document.documentElement.innerHTML);let vu=0;
async function nouvelleVersion(){if(document.hidden||$('#maj')||Date.now()-vu<60000)return;vu=Date.now();try{const r=await fetch(location.pathname,{cache:'no-store'});if(!r.ok||version(await r.text())<=ici)return;
 const d=document.createElement('div');d.id='maj';d.setAttribute('role','status');d.innerHTML='Nouvelle version du site <button type="button">Mettre à jour</button>';d.querySelector('button').onclick=async()=>{await fetch(location.pathname,{cache:'reload'}).catch(()=>{});location.reload()};$('.tete').after(d)}catch(e){}}
document.addEventListener('visibilitychange',nouvelleVersion);setInterval(nouvelleVersion,180000);

/* ---------- Livres et stock, gardés à jour en direct ---------- */
const livres=new Map,stock=new Map,editeurs=new Map,prive=new Map,etat={pret:false,erreur:null,quand:0};
const STD={poche:{h:180,w:110,e:20,g:200},gf:{h:240,w:155,e:25,g:450},bd:{h:300,w:230,e:12,g:550}};
/* Dimensions d'un livre en cm et kg ; à défaut, celles de son format */
const mesures=l=>{if(l.type=='produit')return{h:20,w:16,e:1,kg:.2};const s=STD[l.format]||STD.poche;return{h:(l.hauteur_mm||s.h)/10,w:(l.largeur_mm||s.w)/10,e:(l.epaisseur_mm||s.e)/10,kg:(l.poids_g||s.g)/1000}};
const preparer=l=>{const a=(l.auteurs||'').split(',')[0].trim().split(/\s+/);l.cle=norm(a[a.length-1])+' '+norm(l.titre);l.txt=norm([l.titre,l.auteurs,l.editeur,l.collection,l.genre,(l.styles||[]).join(' '),l.isbn].join(' '));l.mots=[...new Set(l.txt.split(' '))];l.colle=norm(l.titre).split(' ').filter(w=>!VIDES.has(w)).join('');return l};
/* Couverture : celle rangée chez nous, sinon Open Library, sinon le titre. Jamais la BnF : 1 Mo par image, et elle bloque */
const bonne={},sources=l=>[l.couverture,l.isbn?`https://covers.openlibrary.org/b/isbn/${l.isbn}-M.jpg?default=false`:''].filter(Boolean);
function couv(l,lm,hm,k){const m=mesures(l),e=k||Math.min(lm/m.w,hm/m.h),S=sources(l),i=bonne[S[0]]??0;return`<span class="couv" style="width:${Math.round(m.w*e)}px;height:${Math.round(m.h*e)}px"><span aria-hidden="true">${esc(l.titre)}</span>${i<S.length?`<img alt="" loading="lazy" decoding="async" data-i="${i}" data-s="${esc(JSON.stringify(S))}" src="${esc(S[i])}">`:''}</span>`}
function suivante(g){const S=JSON.parse(g.dataset.s),i=+g.dataset.i+1;bonne[S[0]]=i;if(i<S.length){g.dataset.i=i;g.src=S[i]}else g.remove()}
document.addEventListener('error',e=>{if(e.target.dataset?.s)suivante(e.target)},true);
document.addEventListener('load',e=>{const g=e.target;if(g.dataset?.s)g.naturalWidth>20?g.classList.add('vu'):suivante(g)},true);
async function tout(table,cle='id',egal={}){const R=[];for(;;){const{data,error}=await sb.from(table).select('*').match(egal).order(cle).range(R.length,R.length+999);if(error)throw error;R.push(...data);if(data.length<1000)return R}}
async function chargerPrive(){try{const P=await tout('stock_prive','stock_id');prive.clear();for(const p of P)prive.set(p.stock_id,p.prix_achat);signaler()}catch(e){}}
async function charger(){
 try{const[L,S,E]=await Promise.all([tout('livres'),tout('stock'),tout('editeurs','nom')]);
  livres.clear();for(const l of L)if(!l.retire)livres.set(l.id,preparer(l));stock.clear();for(const s of S)stock.set(s.id,s);editeurs.clear();for(const e of E)editeurs.set(e.nom,e.distributeur);
  Object.assign(etat,{pret:true,erreur:null,quand:Date.now()})}catch(e){etat.erreur=motif(e)}
 emettre('livres')}
let st;const signaler=()=>{clearTimeout(st);st=setTimeout(emettre,120,'livres')};
/* Applique une ligne reçue de la base (la sienne ou celle d'un collègue) */
function recu(table,r){if(!r)return;if(table=='livres')r.retire?livres.delete(r.id):livres.set(r.id,preparer(r));else if(table=='stock')stock.set(r.id,r);else editeurs.set(r.nom,r.distributeur);signaler()}
const change=table=>p=>{if(p.eventType=='DELETE'){(table=='livres'?livres:stock).delete(p.old.id);signaler()}else recu(table,p.new)};
let deja=false;
const canal=sb.channel('tata-vroomette').on('postgres_changes',{event:'*',schema:'public',table:'vans'},p=>emettre('vans',p.new?.id));
for(const t of['livres','stock','editeurs'])canal.on('postgres_changes',{event:'*',schema:'public',table:t},change(t));
canal.subscribe(s=>{if(s=='SUBSCRIBED'){if(deja){charger();emettre('vans',0)}deja=true}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-etat.quand>120000){etat.quand=Date.now();charger();emettre('vans',0)}});

return{sb,$,esc,n0,nf,euro,norm,pl,encre,nuance,lisible,theme,ico,fermable,trouver,preparer,motif,dire,on,emettre,connexion,exiger,tete,livres,stock,editeurs,prive,etat,GENRES,STD,mesures,tout,couv,cents,ht,remise,taux,charger,chargerPrive,recu,get equipe(){return equipe}};
})();
