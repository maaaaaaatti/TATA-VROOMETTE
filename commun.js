/* TATA VROOMETTE : ce que les deux pages partagent (base, session, livres, outils) */
const TV=(()=>{
'use strict';
// Adresse et clé PUBLIQUES du projet Supabase : seules, elles permettent de lire, pas de modifier.
// Pour modifier, il faut le compte d'équipe ; ce sont les règles de la base qui le vérifient.
/* Chaque demande à la base dit au passage si le réseau répond */
let coupe=false;const reseau=c=>{if(c==coupe)return;coupe=c;emettre('reseau',!c)};
const sb=supabase.createClient('https://kycqyxdfskqdpygmobbk.supabase.co','sb_publishable_PhgjRFdD2impbrhWUUREKA_43Dll_Xm',{global:{fetch:async(u,o)=>{try{const r=await fetch(u,o);reseau(false);return r}catch(e){if(!o?.signal?.aborted)reseau(true);throw e}}}});

/* ---------- Petits outils ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n0=v=>Math.round(v).toLocaleString('fr-FR'),nf=v=>(Math.round(v*10)/10).toLocaleString('fr-FR');
const euro=c=>c==null?'':(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
/* Encre la plus lisible sur une couleur (contraste WCAG), et nuance qui garde ce contraste */
const rvb=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),lum=c=>rvb(c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const encre=c=>1.05/(lum(c)+.05)>(lum(c)+.05)/(lum('#1c1c1a')+.05)?'#fff':'#1c1c1a',nuance=(c,k)=>{const v=encre(c)=='#fff'?0:255;return'#'+rvb(c).map(x=>Math.round(x+(v-x)*k).toString(16).padStart(2,'0')).join('')};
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

/* ---------- Messages : réussite ou erreur, avec « Annuler » qui reste le temps de le lire ---------- */
let mt;const $$=q=>[...document.querySelectorAll(q)];
function dire(texte,bouton,fn,erreur){
 $('#toast')?.remove();const t=document.createElement('div');t.id='toast';t.setAttribute('role',erreur?'alert':'status');if(erreur)t.className='rate';
 ($$('dialog[open]').at(-1)||document.body).append(t);
 requestAnimationFrame(()=>{t.innerHTML=ico(erreur?'attention':'coche')+'<span></span>';t.children[1].textContent=texte;if(bouton){const b=document.createElement('button');b.type='button';b.textContent=bouton;b.onclick=()=>{t.remove();fn()};t.append(b)}});
 const fin=ms=>{clearTimeout(mt);mt=setTimeout(()=>t.remove(),ms)};fin(bouton?30000:erreur?10000:5000);t.onpointerenter=()=>clearTimeout(mt);t.onpointerleave=()=>fin(4000)}
const rate=e=>dire(typeof e=='string'?e:motif(e),null,null,1);
/* Fait réagir le nombre ou la ligne qui vient de changer */
const signale=e=>{if(!e)return;e.classList.remove('bouge');void e.offsetWidth;e.classList.add('bouge')};
/* Petit menu sous un bouton */
let popB,popT=0;
function pop(b,html){if(popB==b&&Date.now()-popT<300)return;let d=$('#pop');if(!d){d=document.createElement('div');d.id='pop';d.popover='auto';d.addEventListener('toggle',e=>{if(e.newState=='closed'){popT=Date.now();b.setAttribute?.('aria-expanded',false)}});d.addEventListener('click',e=>{if(e.target.closest('button:not([data-garde])'))d.hidePopover()})}
 d.setAttribute('role','group');d.setAttribute('aria-label',b.getAttribute('aria-label')||b.textContent.trim());(b.closest('dialog,main,header')||document.body).append(d);d.innerHTML=html;popB=b;d.showPopover();const r=b.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight;d.style.left=Math.max(12,Math.min(r.right-w,innerWidth-w-12))+'px';d.style.top=(r.bottom+h+10>innerHeight&&r.top-h-8>0?r.top-h-8:Math.min(r.bottom+8,Math.max(8,innerHeight-h-8)))+'px'}
/* Haut d'une fenêtre : titre et croix */
const haut=(t,id,x='')=>`<div class="wh">${x}<h2 id="${id}">${t}</h2><button type="button" class="rond doux" data-ferme aria-label="Fermer">${ico('croix')}</button></div>`;
document.addEventListener('click',e=>{if(e.target.closest('[data-ferme]'))e.target.closest('dialog')?.close()});
/* Rien à montrer : toujours un dessin, une phrase et un bouton */
const DESSINS={livres:'<path d="M14 84h104"/><rect class="v" x="26" y="32" width="18" height="52" rx="3"/><rect x="48" y="22" width="14" height="62" rx="3"/><path class="v" d="M70 37l16-5 15 48-16 4z"/>',cherche:'<circle class="v" cx="58" cy="44" r="27"/><path d="M78 64l22 22M46 40h24M46 50h15"/>',cadenas:'<rect class="v" x="40" y="42" width="52" height="42" rx="11"/><path d="M50 42V30a16 16 0 0 1 32 0v12M66 58v10"/>',caisse:'<path d="M14 84h104"/><rect class="v" x="28" y="52" width="76" height="32" rx="8"/><path d="M38 52V22h56v30M50 34h32M50 43h18M58 68h16"/>',etagere:'<rect class="v" x="24" y="16" width="84" height="68" rx="7"/><path d="M24 50h84M38 50V30M46 50V26M54 50V32M80 84V62M88 84V66M96 84V60"/>'};
const vide=(d,t,p,b='')=>`<div class="vide"><svg class="dessin" viewBox="0 0 132 100" aria-hidden="true">${DESSINS[d]}</svg><h2>${t}</h2>${p?`<p>${p}</p>`:''}${b?`<div class="actions">${b}</div>`:''}</div>`;

/* ---------- Événements entre les fichiers ---------- */
const ecoute={},on=(e,f)=>(ecoute[e]||=[]).push(f),emettre=(e,x)=>(ecoute[e]||[]).forEach(f=>f(x));

/* ---------- Sans réseau : une copie du stock est gardée dans ce navigateur ---------- */
const coffre=(()=>{let b;const ouvrir=()=>b||=new Promise((r,e)=>{const q=indexedDB.open('mama-vroomette',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>e(q.error)}),op=(m,f)=>ouvrir().then(d=>new Promise((r,e)=>{const t=d.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>e(t.error)}));
 return{lire:k=>op('readonly',s=>s.get(k)).catch(()=>null),garder:(k,v)=>op('readwrite',s=>s.put(v,k)).catch(()=>{})}})();
const note_=(k,v)=>{try{v==null?localStorage.removeItem('tv-'+k):localStorage.setItem('tv-'+k,v)}catch(e){}},lu_=k=>{try{return localStorage.getItem('tv-'+k)}catch(e){return null}};
addEventListener('offline',()=>reseau(true));addEventListener('online',()=>essayer());
/* Réseau coupé : on réessaie toutes les dix secondes, puis on relit tout */
const essayer=()=>sb.from('editeurs').select('nom').limit(1).then(()=>{},()=>{});setInterval(()=>coupe&&!document.hidden&&essayer(),10000);

/* ---------- Session : un compte d'équipe, partagé (se déconnecter ne touche que cet appareil) ---------- */
let equipe=false,apres=null;
/* Sans réseau, on ne peut rien vérifier : un appareil déjà connecté le reste (la base, elle, vérifie toujours) */
const dejaEquipe=()=>{try{const i=JSON.parse(localStorage.getItem(sb.auth.storageKey))?.user?.id;return!!i&&lu_('equipe')==i}catch(e){return false}};let attendu=dejaEquipe();
const apparence=()=>document.documentElement.dataset.theme||'clair';
function compte(){const c=$('.tete .compte');if(c)c.innerHTML=`<button type="button" class="nu-b" id="aide" aria-label="Aide" aria-haspopup="dialog">${ico('aide')}<span>Aide</span></button><button type="button" class="rond nu-b" id="profil" data-equipe="${equipe}" aria-haspopup="true" aria-label="${equipe?'Compte et affichage':'Affichage'}">${ico(equipe?'profil':'reglage')}</button>${equipe||attendu?'':'<button type="button" class="pri" id="entrer">Se connecter</button>'}`}
function menuCompte(b){pop(b,`${equipe?'<p><b>Équipe connectée</b></p>':''}<div class="seg" role="group" aria-label="Affichage">${[['clair','Clair'],['sombre','Sombre'],['auto','Auto']].map(([k,t])=>`<button type="button" data-garde data-theme-v="${k}" aria-pressed="${apparence()==k}">${t}</button>`).join('')}</div><p class="mut">Taille du texte</p><div class="seg" role="group" aria-label="Taille du texte">${[['','Normal','1em'],['grand','Grand','1.1em'],['tres-grand','Très grand','1.2em']].map(([k,t,e])=>`<button type="button" data-garde data-texte-v="${k}" aria-pressed="${(document.documentElement.dataset.texte||'')==k}" style="font-size:${e}">${t}</button>`).join('')}</div>${equipe?`<button type="button" id="sauver">${ico('tableur')}<span>Télécharger une sauvegarde<small>${TV.derniereSauvegarde?.()||''}</small></span></button><button type="button" id="sortir">${ico('sortir')}Se déconnecter</button>`:''}${installer||pomme()?`<button type="button" id="installer">${ico('plus')}Mettre une icône sur cet appareil</button>`:''}`)}
/* Icône sur l'écran d'accueil : le navigateur propose, sinon on explique (iPhone, iPad) */
let installer=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e});addEventListener('appinstalled',()=>{installer=null});
const pomme=()=>/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1&&!navigator.standalone;
document.addEventListener('click',e=>{if(!e.target.closest('#installer'))return;if(installer){installer.prompt();installer=null;return}const d=document.createElement('dialog');d.setAttribute('aria-labelledby','din-t');d.innerHTML=`${haut('Mettre une icône','din-t')}<div class="pile"><ol class="pas-a-pas"><li>Touche le bouton « Partager » du navigateur (un carré avec une flèche vers le haut).</li><li>Choisis « Sur l'écran d'accueil ».</li><li>Touche « Ajouter ».</li></ol><button type="button" class="pri grand" data-ferme>C'est compris</button></div>`;document.body.append(d);fermable(d);d.onclose=()=>d.remove();d.showModal()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-theme-v]');if(t){document.documentElement.dataset.theme=t.dataset.themeV;try{localStorage.setItem('tv-apparence',t.dataset.themeV)}catch(x){}for(const b of $$('[data-theme-v]'))b.setAttribute('aria-pressed',b==t);emettre('theme')}const g=e.target.closest('[data-texte-v]');if(g){document.documentElement.dataset.texte=g.dataset.texteV;note_('texte',g.dataset.texteV||null);for(const b of $$('[data-texte-v]'))b.setAttribute('aria-pressed',b==g);emettre('theme')}if(e.target.closest('#sortir'))sb.auth.signOut({scope:'local'})});
let tv;
async function verifier(s){let ok=false,encore=false;if(s){const{data,error}=await sb.rpc('est_equipe');if(error&&!error.code){encore=true;ok=dejaEquipe()}else{ok=data===true;note_('equipe',ok?s.user.id:null)}}else if(dejaEquipe())encore=ok=true;
 clearTimeout(tv);if(encore)tv=setTimeout(async()=>verifier((await sb.auth.getSession()).data.session),4000);if(encore&&!ok)return;
 const att=attendu;if(ok===equipe&&!att)return;attendu=false;equipe=ok;compte();if(ok)chargerPrive();else prive.clear();emettre('session',ok);const f=apres;apres=null;if(f&&ok)f();else if(f&&att)connexion(f)}
sb.auth.onAuthStateChange((e,s)=>{if(e=='SIGNED_OUT')note_('equipe',null);if(e!='TOKEN_REFRESHED')setTimeout(verifier,0,s)});
function connexion(fn){apres=fn||null;let d=$('#dconnexion');
 if(!d){d=document.createElement('dialog');d.id='dconnexion';d.setAttribute('aria-labelledby','dco-t');
  d.innerHTML=`<form>${haut('Se connecter','dco-t')}<div class="pile"><label for="dco-m">Adresse e-mail<input id="dco-m" type="email" autocomplete="username" required></label>
<div class="secret"><label for="dco-p">Mot de passe<input id="dco-p" type="password" autocomplete="current-password" required></label><button type="button" class="rond nu-b" id="dco-v" aria-label="Afficher le mot de passe" aria-pressed="false">${ico('oeil')}</button></div>
<p class="alerte" id="dco-e" role="alert"></p><button class="pri grand">Se connecter</button></div></form>`;fermable(d);
  document.body.append(d);$('#dco-v').onclick=()=>{const v=$('#dco-p').type=='password';$('#dco-p').type=v?'text':'password';$('#dco-v').setAttribute('aria-pressed',v)};d.onclose=()=>{$('#dco-p').value=''};
  $('form',d).onsubmit=async e=>{e.preventDefault();const b=$('.pri',d),err=$('#dco-e');b.disabled=true;err.textContent='';
   const{error}=await sb.auth.signInWithPassword({email:$('#dco-m').value.trim(),password:$('#dco-p').value});
   if(error)err.textContent=/invalid login/i.test(error.message)?'Adresse ou mot de passe incorrect.':/not confirmed/i.test(error.message)?"Ce compte n'est pas confirmé dans Supabase.":motif(error);
   else{const{data,error:x}=await sb.rpc('est_equipe');if(data===true)d.close();else{err.textContent=x?motif(x):"Ce compte existe, mais il n'est pas encore ajouté à l'équipe.";await sb.auth.signOut({scope:'local'})}}
   b.disabled=false}}
 d.showModal()}
const exiger=fn=>equipe?fn():attendu?void(apres=fn):connexion(fn);
const ICO={aide:'<circle cx="12" cy="12" r="9"/><path d="M9.300 9.400a2.800 2.800 0 1 1 4 2.600c-.9.400-1.300 1-1.300 1.900v.300M12 17.200v.050"/>',verrou:'<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',ouvert:'<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 7.800-1.200"/>',vendre:'<path d="M5 8.500h14l1 11.500H4z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',stock:'<path d="M4 4h4v16H4zM8 6h4v14H8zM13.2 6.6l3.8-1 3.6 13.6-3.8 1z"/>',rayons:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M10 4v8M15 12v8"/>',van:'<path d="M2 17V7a1 1 0 0 1 1-1h11l4 5 3 1a1 1 0 0 1 1 1v4h-3M2 17h2M9 17h5M14 6v5h4"/><circle cx="6.5" cy="17.5" r="2.2"/><circle cx="16.5" cy="17.5" r="2.2"/>',ventes:'<path d="M4 20h16M7 20v-7M12 20V5M17 20v-11"/>',plus:'<path d="M12 5v14M5 12h14"/>',moins:'<path d="M5 12h14"/>',scan:'<path d="M3 8V5a1 1 0 0 1 1-1h3M17 4h3a1 1 0 0 1 1 1v3M21 16v3a1 1 0 0 1-1 1h-3M7 20H4a1 1 0 0 1-1-1v-3M7 8v8M10.5 8v8M13.5 8v8M17 8v8"/>',filtre:'<path d="M3 6h18M6 12h12M10 18h4"/>',trier:'<path d="M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3"/>',outils:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',gomme:'<path d="M8 20h12M4.5 14.500l9-9 6 6L12 19H8z"/>',retour:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10"/>',refaire:'<path d="M15 7l5 5-5 5M20 12H9a5 5 0 0 0 0 10"/>',etoile:'<path d="M12 3.500l2.6 5.4 5.9.8-4.3 4.1 1 5.900L12 16.900l-5.2 2.8 1-5.900L3.5 9.700l5.9-.8z"/>',croix:'<path d="M6 6l12 12M18 6L6 18"/>',coche:'<path d="M5 12.500l4.5 4.500L19 7.5"/>',attention:'<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5.500M12 16.300v.2"/>',profil:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',reglage:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.500v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',sortir:'<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9"/>',oeil:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',livre:'<path d="M5 4.500A1.5 1.5 0 0 1 6.5 3H19v15H6.500A1.5 1.5 0 0 0 5 19.5 1.5 1.5 0 0 0 6.5 21H19M5 4.500v15M9 8h6"/>',tag:'<path d="M3.5 12.500V4.500a1 1 0 0 1 1-1h8l8 8a1.4 1.4 0 0 1 0 2l-7 7a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.3"/>',photo:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',face:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 11.500h4"/>',tranche:'<path d="M4.500 4h3.500v16H4.500zM10.200 4h3.500v16h-3.500zM16 4h3.500v16H16z"/>',bas:'<path d="M6 9.500l6 6 6-6"/>',gauche:'<path d="M15 5l-7 7 7 7"/>',droite:'<path d="M9 5l7 7-7 7"/>',liste:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',grille:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',corbeille:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',crayon:'<path d="M4 20l1-4L16.5 4.500a1.5 1.5 0 0 1 2 0l1 1a1.5 1.5 0 0 1 0 2L8 19z"/>',baguette:'<path d="M4 20L15 9M13 4v3M11.5 5.500h3M19 8v3M17.5 9.500h3M19 15v3M17.5 16.500h3"/>',tableur:'<path d="M12 3v11M8 10l4 4 4-4M4 17v3h16v-3"/>',tourner:'<path d="M20 12a8 8 0 1 1-2.5-5.800M20 3v4h-4"/>',copier:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',regle:'<path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4"/>'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
function tete(page){const h=$('.tete'),a=(p,u,t)=>`<a href="${u}"${p==(page=='van'?'rayons':page)?' aria-current="page"':''}>${ico(p)}<span>${t}</span></a>`;
 h.innerHTML=`<a class="saut" href="#contenu">Aller au contenu</a><a class="marque" href="./">MAMA VROOMETTE</a><nav aria-label="Pages">${a('vendre','vendre.html','Vendre')}${a('stock','./','Stock')}${a('rayons','rayons.html','Rayons')}${a('ventes','ventes.html','Ventes')}</nav><div class="compte"></div>`;
 compte();h.addEventListener('click',e=>{if(e.target.closest('#entrer'))connexion();const p=e.target.closest('#profil');if(p)menuCompte(p)})}
/* Une fenêtre se ferme d'un clic à côté, mais jamais quand on sélectionne du texte en débordant */
function fermable(d){let hors=false;const dehors=e=>{const r=d.getBoundingClientRect();return e.target==d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};d.addEventListener('pointerdown',e=>hors=dehors(e));d.addEventListener('click',e=>{if(hors&&dehors(e))d.close()})}

/* ---------- Recherche tolérante : fautes de frappe, titres incomplets, mots collés ou en trop ---------- */
const VIDES=new Set('le la les l de des du d un une et en au aux'.split(' '));
/* Nombre de fautes entre ce qui est tapé et le début d'un mot (deux lettres inversées comptent pour une) */
function fautes(a,b){const n=a.length,m=Math.min(b.length,n+2);let pp,p=Array.from({length:m+1},(_,j)=>j);
 for(let i=1;i<=n;i++){const c=[i];for(let j=1;j<=m;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v}pp=p;p=c}return Math.min(...p)}
function note(w,m){if(m==w)return 0;if(m.startsWith(w))return 1;const n=w.length;if(n>2&&m.includes(w))return 2;if(n<4||/\d/.test(w)||n<6&&w[0]!=m[0]||m.length<n-2)return 99;const f=fautes(w,m);return f<=(n>6?2:1)?2+2*f:99}
/* Propose la bonne orthographe : « damsio » donne « Damasio » */
function corriger(q,L){const mots=new Map;for(const l of L)for(const w of`${l.titre} ${l.auteurs||''}`.split(/[^\p{L}\p{N}]+/u))if(w&&!mots.has(norm(w)))mots.set(norm(w),w);let change=0;
 const R=q.trim().split(/\s+/).map(w=>{const n=norm(w);if(!n||VIDES.has(n)||[...mots.keys()].some(m=>m.startsWith(n)))return w;let b=99,r=w;for(const[m,o]of mots){const v=note(n,m);if(v<b){b=v;r=o}}if(b<99)change=1;return r});return change?R.join(' '):null}
/* Renvoie les livres trouvés, du plus proche au plus éloigné ; approx dit qu'il n'y a rien d'exact */
function trouver(q,L,livre=x=>x){const T=norm(q).split(' ').filter(Boolean),U=T.filter(w=>!VIDES.has(w)),M=U.length?U:T;if(!M.length)return{L:[...L],approx:false,vide:true};
 const memo=M.map(()=>new Map),colle=M.join(''),R=[];
 for(const x of L){const l=livre(x);let s=0,absent=0,faute=0;M.forEach((w,i)=>{let b=99;for(const m of l.mots){let v=memo[i].get(m);if(v===undefined)memo[i].set(m,v=note(w,m));if(v<b&&!(b=v))break}if(b==99&&w.length>4&&l.colle.includes(w))b=2;if(b==99)absent++;else{s+=b;if(b>2)faute++}});
  if(absent&&colle.length>4&&l.colle.includes(colle)){absent=0;s=2}if(absent>(M.length>2?1:0))continue;const c=l.colle;R.push({x,s:s+absent*8-(c.startsWith(colle)?1:0)+Math.min(1,Math.max(0,c.length-colle.length)/40),net:!absent&&!faute})}
 const net=R.filter(r=>r.net);return{L:(net.length?net:R).sort((a,b)=>a.s-b.s).map(r=>r.x),approx:!net.length&&R.length>0}}

/* ---------- Nouvelle version du site : un onglet resté ouvert garde l'ancienne, on le signale ---------- */
const version=t=>+(t.match(/commun\.js\?v=(\d+)/)?.[1]||0),ici=version(document.documentElement.innerHTML);let vu=0;
async function nouvelleVersion(){if(document.hidden||$('#maj')||Date.now()-vu<60000)return;vu=Date.now();try{const r=await fetch(location.pathname,{cache:'no-store'});if(!r.ok||version(await r.text())<=ici)return;
 const d=document.createElement('div');d.id='maj';d.setAttribute('role','status');d.innerHTML='Nouvelle version du site <button type="button" class="pri">Mettre à jour</button>';d.querySelector('button').onclick=async()=>{await fetch(location.pathname,{cache:'reload'}).catch(()=>{});location.reload()};$('.tete').after(d)}catch(e){}}
document.addEventListener('visibilitychange',nouvelleVersion);setInterval(nouvelleVersion,180000);

/* ---------- Livres et stock, gardés à jour en direct ---------- */
const livres=new Map,stock=new Map,editeurs=new Map,prive=new Map,etat={pret:false,erreur:null,quand:0};
const STD={poche:{h:180,w:110,e:20,g:200},gf:{h:240,w:155,e:25,g:450},bd:{h:300,w:230,e:12,g:550}};
/* Dimensions d'un livre en cm et kg ; à défaut, celles de son format */
const mesures=l=>{if(l.type=='produit')return{h:20,w:16,e:1,kg:.2};const s=STD[l.format]||STD.poche;return{h:(l.hauteur_mm||s.h)/10,w:(l.largeur_mm||s.w)/10,e:(l.epaisseur_mm||s.e)/10,kg:(l.poids_g||s.g)/1000}};
const preparer=l=>{const a=(l.auteurs||'').split(',')[0].trim().split(/\s+/);l.cle=norm(a[a.length-1])+' '+norm(l.titre);l.txt=norm([l.titre,l.auteurs,l.editeur,l.collection,l.genre,(l.styles||[]).join(' '),l.isbn].join(' '));l.mots=[...new Set(l.txt.split(' '))];l.colle=norm(l.titre).split(' ').filter(w=>!VIDES.has(w)).join('');return l};
/* Couverture : celle rangée chez nous, sinon Open Library, sinon le titre. Jamais la BnF : 1 Mo par image, et elle bloque */
const bonne={},sources=l=>[l.couverture,l.isbn?`https://covers.openlibrary.org/b/isbn/${l.isbn}-M.jpg?default=false`:''].filter(Boolean);
function couv(l,lm,hm,k){if(l.type=='produit'&&!l.couverture)return`<span class="couv objet" style="width:${lm||60}px;height:${lm||60}px">${ico('tag')}</span>`;const m=mesures(l),e=k||Math.min(lm/m.w,hm/m.h),S=sources(l),i=bonne[S[0]]??0;return`<span class="couv" style="width:${Math.round(m.w*e)}px;height:${Math.round(m.h*e)}px"><span aria-hidden="true">${esc(l.titre)}</span>${i<S.length?`<img alt="" loading="lazy" decoding="async" data-i="${i}" data-s="${esc(JSON.stringify(S))}" src="${esc(S[i])}">`:''}</span>`}
function suivante(g){const S=JSON.parse(g.dataset.s),i=+g.dataset.i+1;bonne[S[0]]=i;if(i<S.length){g.dataset.i=i;g.src=S[i]}else g.remove()}
document.addEventListener('error',e=>{if(e.target.dataset?.s)suivante(e.target)},true);
document.addEventListener('load',e=>{const g=e.target;if(g.dataset?.s)g.naturalWidth>20?g.classList.add('vu'):suivante(g)},true);
async function tout(table,cle='id',egal={}){const R=[];for(;;){const{data,error}=await sb.from(table).select('*').match(egal).order(cle).range(R.length,R.length+999);if(error)throw error;R.push(...data);if(data.length<1000)return R}}
async function chargerPrive(){try{if(coupe)throw 0;const P=await tout('stock_prive','stock_id');prive.clear();for(const p of P)prive.set(p.stock_id,p.prix_achat);signaler()}catch(e){const c=!prive.size&&await coffre.lire('copie');if(c?.prive&&equipe){for(const[k,v]of c.prive)prive.set(k,v);signaler()}}}
const remplir=(L,S,E)=>{livres.clear();for(const l of L)if(!l.retire)livres.set(l.id,preparer(l));stock.clear();for(const s of S)stock.set(s.id,s);editeurs.clear();for(const e of E)editeurs.set(e.nom,e.distributeur)};
async function deCopie(){if(etat.pret)return;const c=await coffre.lire('copie');if(etat.pret)return;if(!c){if(coupe){etat.erreur=motif('network');emettre('livres')}return}remplir(c.livres,c.stock,c.editeurs);Object.assign(etat,{pret:true,copie:c.quand});emettre('charge',c.faits||[]);emettre('livres')}
/* La base d'abord ; si elle tarde ou ne répond pas, la copie gardée ici */
async function charger(){const lent=etat.pret?0:setTimeout(deCopie,2500);
 try{const[L,S,E]=await Promise.all([tout('livres'),tout('stock'),tout('editeurs','nom')]);remplir(L,S,E);
  Object.assign(etat,{pret:true,erreur:null,quand:Date.now(),copie:null});emettre('charge',null)}catch(e){etat.erreur=motif(e);await deCopie()}clearTimeout(lent);
 emettre('livres')}
let tcop;const copier=()=>{clearTimeout(tcop);tcop=setTimeout(()=>etat.pret&&coffre.garder('copie',{quand:etat.copie||etat.quand,livres:[...livres.values()].map(({cle,txt,mots,colle,...l})=>l),stock:[...stock.values()],editeurs:[...editeurs].map(([nom,distributeur])=>({nom,distributeur})),prive:equipe?[...prive]:null,faits:(TV.file?.()||[]).map(p=>p.id)}),1200)};
on('livres',copier);on('session',copier);on('reseau',ok=>{if(!ok){deCopie();if(equipe&&!prive.size)chargerPrive()}else{etat.quand=Date.now();charger();if(equipe)chargerPrive();emettre('vans',0)}});
let st;const signaler=()=>{clearTimeout(st);st=setTimeout(emettre,120,'livres')};
/* Applique une ligne reçue de la base (la sienne ou celle d'un collègue) */
function recu(table,r){if(!r)return;if(table=='livres')r.retire?livres.delete(r.id):livres.set(r.id,preparer(r));else if(table=='stock')stock.set(r.id,r);else editeurs.set(r.nom,r.distributeur);signaler()}
const change=table=>p=>{if(p.eventType=='DELETE'){(table=='livres'?livres:stock).delete(p.old.id);signaler()}else recu(table,p.new)};
let deja=false;
const canal=sb.channel('tata-vroomette').on('postgres_changes',{event:'*',schema:'public',table:'vans'},p=>emettre('vans',p.new?.id));
for(const t of['livres','stock','editeurs'])canal.on('postgres_changes',{event:'*',schema:'public',table:t},change(t));
canal.subscribe(s=>{if(s=='SUBSCRIBED'){if(deja){charger();emettre('vans',0)}deja=true}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-etat.quand>120000){etat.quand=Date.now();charger();emettre('vans',0)}});

/* Le site lui-même est gardé dans le navigateur (sw.js), pour s'ouvrir sans réseau */
if('serviceWorker'in navigator&&ici)addEventListener('load',()=>navigator.serviceWorker.register('sw.js?v='+ici).catch(()=>{}));
const couleurBarre=()=>{let m=$('meta[name=theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.append(m)}m.content=getComputedStyle(document.body).backgroundColor};couleurBarre();on('theme',couleurBarre);
if(navigator.onLine===false)setTimeout(reseau,0,true);

/* Page réservée : on attend la vérification avant de demander de se connecter */
const reserve=p=>attendu?'<p class="attente">Chargement…</p>':vide('cadenas',"Réservé à l'équipe",p,'<button type="button" class="pri" data-a="entrer">Se connecter</button>');
return{reserve,coffre,get coupe(){return coupe},sb,$,esc,n0,nf,euro,norm,pl,encre,nuance,lisible,theme,ico,fermable,trouver,corriger,preparer,$$,rate,signale,pop,haut,vide,motif,dire,on,emettre,connexion,exiger,tete,livres,stock,editeurs,prive,etat,GENRES,STD,mesures,tout,couv,cents,ht,remise,taux,charger,chargerPrive,recu,get equipe(){return equipe}};
})();
