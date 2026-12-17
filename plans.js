/* Plans des vans pour les pages Stock et Rayons : lecture, rayon d'un livre, modifications.
   Une modification est une fonction : si un collègue a enregistré entre-temps, on la rejoue sur sa version. */
TV.plans=(()=>{
'use strict';
const{sb}=TV,V=new Map,attente=[],lu=k=>{try{return localStorage.getItem('tv-'+k)}catch(e){return null}};
let ref=+lu('van')||1,S=null,RG=null,ou=new Map,pret=false,occupe=false,dit=false;
const RA=TV_RANGEMENT({biblio:{n:'Bibliothèque',s:[120,25,150],c:(TV.theme('wood')[0]||'#dcb988')},present:{n:'Présentoir',s:[80,30,140],c:(TV.theme('wood')[0]||'#dcb988'),kg:18}},{get S(){return S}});
const copie=x=>JSON.parse(JSON.stringify(x));
function calculer(){const v=V.get(ref);S=RA.clean(v?.plan);S.items.forEach(o=>RA.clamp(RA.fit(o)));RG=RA.ranger();ou=RA.places();TV.emettre('plan')}
/* Reporte rayons, noms, cases, niveaux et présentoirs dans le plan complet, sans toucher aux autres meubles */
function reporter(v){const brut=v.plan?copie(v.plan):RA.clean(null);brut.sec=copie(S.sec);for(const o of brut.items){const q=S.items.find(q=>q.id==o.id&&q.t==o.t);if(q)for(const k of q.t=='present'?['n','av']:['n','cs','lv','m','fa'])o[k]=copie(q[k])}v.plan=brut}
function appliquer(fn){fn(S,RA);S.items.forEach(o=>RA.fit(o));reporter(V.get(ref));calculer()}
async function envoyer(){if(occupe||!attente.length)return;occupe=true;TV.emettre('enregistre','…');
 try{for(let essai=0;attente.length&&essai<6;essai++){const n=attente.length,v=V.get(ref),{data,error}=await sb.from('vans').update({nom:v.nom,plan:v.plan}).eq('id',v.id).eq('version',v.version).select('version,modifie_le');if(error)throw error;
  if(data.length){Object.assign(v,data[0]);attente.splice(0,n);essai=0}else{const r=await sb.from('vans').select('*').eq('id',v.id).single();if(r.error)throw r.error;V.set(v.id,r.data);calculer();for(const f of attente)appliquer(f)}}
  TV.emettre('enregistre','ok');dit=false}catch(e){TV.emettre('enregistre','erreur');if(!dit)TV.rate(TV.coupe?'Pas de réseau : le rangement sera enregistré au retour du réseau. Ne ferme pas cette page.':e);dit=TV.coupe;setTimeout(()=>{occupe=false;envoyer()},5000);return}occupe=false}
const modifier=fn=>TV.exiger(()=>{appliquer(fn);attente.push(fn);envoyer()});
/* Sans réseau : la dernière copie des plans */
async function deCopie(){if(pret)return;const c=await TV.coffre.lire('vans');if(!c||pret)return;for(const v of c)V.set(v.id,v);if(!V.get(ref))ref=1;pret=true;calculer()}TV.on('reseau',ok=>ok||deCopie());setTimeout(deCopie,2500);
async function lire(){const{data,error}=await sb.from('vans').select('*').order('id');if(error)return deCopie();TV.coffre.garder('vans',data);for(const v of data)if((!attente.length&&!occupe||v.id!=ref)&&!(v.version<V.get(v.id)?.version))V.set(v.id,v);if(!V.get(ref))ref=1;pret=true;calculer()}
async function recu(id){if(!id)return lire();if(occupe||attente.length)return;const{data:r}=await sb.from('vans').select('*').eq('id',id).maybeSingle();if(r&&!(r.version<=V.get(id)?.version)&&!attente.length){V.set(id,r);if(id==ref)calculer()}}
addEventListener('beforeunload',e=>{if(attente.length)e.preventDefault()});TV.on('vans',recu);TV.on('livres',()=>pret&&calculer());lire();
/* Premier rayon qui accepte ce livre */
const rayonDe=(l,etat='neuf')=>l.type=='produit'||!S?null:RA.rayonPour({l,et:etat=='neuf'?'neuf':'occ'})||null;
/* Place d'un livre, en mots ; et tous les meubles où il est, présentoirs compris */
const dire=p=>`${p.o.n}, ${p.ligne}${p.ligne==1?'re':'e'} ligne en partant du bas${p.cols>1?`, colonne ${p.col}`:''}${p.face?', de face':''}`;
const places=id=>{const M=new Map;for(const o of S?.items||[])if(o.av?.includes(id))M.set(o.id+'p',{o,n:1,t:`${o.n}, mis en avant`});for(const p of ou.get(id)||[]){const t=dire(p),k=o=>o.n+=p.n;M.has(t)?k(M.get(t)):M.set(t,{o:p.o,n:p.n,t})}return[...M.values()]};
return{RA,V,modifier,rayonDe,dire,places,lire,get S(){return S},get RG(){return RG},get ou(){return ou},get pret(){return pret},get ref(){return ref},set ref(i){ref=+i;try{localStorage.setItem('tv-van',i)}catch(e){}calculer()}};
})();
