/* Garde le site dans le navigateur, pour qu'il s'ouvre sans réseau.
   Une nouvelle version du site (?v=) installe sa propre copie et efface l'ancienne.
   Les données du stock ne passent pas par ici (voir « coffre » dans commun.js). */
const V=new URL(location).searchParams.get('v')||'0',SITE='site-'+V,COUV='couvertures',NB=3000;
const PAGES=['index','vendre','rayons','van','ventes','inventaire','etiquettes','occasion','suivi'].map(p=>p+'.html');
const FICHIERS=['theme.css','commun.css','livres.css','vendre.css','etagere.css','rayons.css','van.css','occasion.css','debut.js','commun.js','aide.js','boutique.js','tableur.js','rangement.js','plans.js','etagere.js','livres.js','vendre.js','rayons.js','van.js','ventes.js','inventaire.js','etiquettes.js','occasion.js','suivi.js'].map(f=>f+'?v='+V);
const FIXES=['lib/supabase.js','lib/code-barres.js','lib/zxing_reader.wasm','lib/three.min.js','lib/OrbitControls.js','polices/schibsted-grotesk.woff2','polices/schibsted-grotesk-ext.woff2','icone.svg','manifest.webmanifest','icones/192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(SITE).then(c=>c.addAll([...PAGES,...FICHIERS,...FIXES].map(u=>new Request(u,{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith('site-')&&k!=SITE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
/* Pages : le réseau d'abord, la copie s'il ne répond pas en 4 secondes */
async function page(r,u){const nom=u.pathname.split('/').pop()||'index.html',copie=()=>caches.match(new URL(nom,registration.scope).href);
 try{return await Promise.race([fetch(r),new Promise((_,non)=>setTimeout(async()=>{if(await copie())non()},4000))])}catch(e){return await copie()||Response.error()}}
/* Fichiers : la copie d'abord, leur numéro change à chaque version */
const fichier=async r=>await caches.match(r)||fetch(r);
async function couverture(r){const c=await caches.open(COUV),d=await c.match(r.url);if(d)return d;try{const x=await fetch(r.url,{mode:'cors',credentials:'omit'});if(x.ok){c.put(r.url,x.clone());c.keys().then(K=>K.slice(0,Math.max(0,K.length-NB)).forEach(k=>c.delete(k)))}return x}catch(e){return Response.error()}}
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||r.cache=='no-store')return;
 if(u.origin==location.origin){if(r.mode=='navigate'||u.pathname.endsWith('.html'))e.respondWith(page(r,u));else e.respondWith(fichier(r))}
 else if(u.pathname.includes('/storage/v1/object/public/couvertures/'))e.respondWith(couverture(r))});
