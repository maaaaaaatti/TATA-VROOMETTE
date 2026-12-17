/* MAMA VROOMETTE : ce que les pages partagent pour la boutique.
   Codes-barres (appareil photo et douchette), ventes, livres mis de côté, sauvegarde. */
(()=>{
'use strict';
const{sb,$,esc,n0,pl,ico,haut,fermable,motif,livres,stock,prive,emettre,on}=TV;
const ETATS={neuf:'Neuf',tres_bon:'Occasion, très bon état',bon:'Occasion, bon état',correct:'Occasion, état correct'};
const ok=r=>{if(r.error)throw r.error;return r.data};

/* ---------- Codes-barres ---------- */
const cle13=s=>{let t=0;for(let i=0;i<12;i++)t+=+s[i]*(i%2?3:1);return(10-t%10)%10};
/* Une douchette réglée pour un clavier américain écrit « &é"'(-è_çà » sur un clavier français : on retrouve les chiffres */
const AZERTY='à&é"\'(-è_ç',chiffres=q=>{const s=String(q).trim();return s.length>7&&[...s].every(c=>AZERTY.includes(c))?[...s].map(c=>AZERTY.indexOf(c)).join(''):s};
function isbn(q){const s=chiffres(q).replace(/[\s.\-–—]/g,'').toUpperCase();
 if(/^97[89]\d{10}$/.test(s))return cle13(s)==+s[12]?{ok:s}:{faux:1};
 if(/^\d{9}[\dX]$/.test(s)){let t=0;for(let i=0;i<10;i++)t+=(s[i]=='X'?10:+s[i])*(10-i);if(t%11)return{faux:1};const b='978'+s.slice(0,9);return{ok:b+cle13(b)}}
 return/^\d{11,14}$/.test(s)?{faux:1}:null}
/* Code de nos étiquettes : il désigne une ligne de stock (ce livre, dans cet état, à ce prix). Il commence par 2, comme les codes internes des magasins */
const codeLigne=id=>{const n=BigInt('0x'+id.replace(/-/g,''))%100000000000n,s='2'+String(n).padStart(11,'0');return s+cle13(s)};
/* Ce que désigne un code lu : une ligne de stock précise, un livre connu, un ISBN inconnu, ou rien */
function lireCode(brut){const c=chiffres(brut).replace(/\D/g,'');if(/^2\d{12}$/.test(c)&&cle13(c)==+c[12]){const s=[...stock.values()].find(s=>codeLigne(s.id)==c);if(s)return{code:c,ligne:s,livre:livres.get(s.livre_id)}}
 const i=isbn(brut)?.ok,l=[...livres.values()].find(l=>l.isbn&&(l.isbn==i||l.isbn==c));return{code:i||c,isbn:i||null,livre:l||null}}

/* Petit son quand un code est lu */
let son;const bip=(f=880)=>{try{son||=new AudioContext;const o=son.createOscillator(),g=son.createGain();o.frequency.value=f;g.gain.setValueAtTime(.08,son.currentTime);g.gain.exponentialRampToValueAtTime(.0001,son.currentTime+.14);o.connect(g).connect(son.destination);o.start();o.stop(son.currentTime+.15)}catch(e){}};

/* Douchette : elle tape les chiffres très vite, puis Entrée. On l'écoute partout, sauf quand on écrit dans une case */
let tape='',quand=0;const ecrit=e=>e&&(e.isContentEditable||/^(TEXTAREA|SELECT)$/.test(e.tagName)||e.tagName=='INPUT'&&!/^(checkbox|radio|range|button|color)$/.test(e.type));
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=performance.now();if(t-quand>60)tape='';quand=t;
 const c=e.code.match(/^(?:Digit|Numpad)(\d)$/)?.[1];if(c){tape+=c;return}if(/^Shift/.test(e.code))return;
 if((e.key=='Enter'||e.key=='Tab')&&tape.length>=8&&!ecrit(document.activeElement)){e.preventDefault();e.stopPropagation();const x=tape;tape='';emettre('code',x)}else tape=''},true);
addEventListener('keyup',e=>{if(e.key==' '&&performance.now()-quand<60)e.preventDefault()},true);

/* ---------- Appareil photo ---------- */
let cam,flux=null,lecteur=null,opt={};
async function lire13(){if(lecteur)return lecteur;if('BarcodeDetector'in window&&(await BarcodeDetector.getSupportedFormats().catch(()=>[])).includes('ean_13'))return lecteur=new BarcodeDetector({formats:['ean_13']});
 await new Promise((r,e)=>{const s=document.createElement('script');s.src='lib/code-barres.js';s.onload=r;s.onerror=()=>e(new Error('Le lecteur de code-barres ne se charge pas.'));document.head.append(s)});
 BarcodeDetectionAPI.prepareZXingModule({overrides:{locateFile:(p,d)=>p.endsWith('.wasm')?new URL('lib/zxing_reader.wasm',location.href).href:d+p}});return lecteur=new BarcodeDetectionAPI.BarcodeDetector({formats:['ean_13']})}
const eteindre=()=>{flux?.getTracks().forEach(t=>t.stop());flux=null;if(cam)$('video',cam).srcObject=null};
function fenetre(){if(cam)return;cam=$('#camera');if(!cam){cam=document.createElement('dialog');cam.id='camera';cam.setAttribute('aria-labelledby','ca-t');document.body.append(cam)}
 cam.innerHTML=`${haut('Scanner','ca-t')}<p id="ca-e" role="status"></p><div class="vue"><video playsinline muted></video><i></i><button type="button" class="rond" id="lampe" aria-label="Lampe" hidden>${ico('reglage')}</button></div><form id="ca-f"><label for="ca-q">Ou tape l'ISBN ou le titre<input id="ca-q" autocomplete="off" enterkeyhint="search"></label><button class="rond" aria-label="Chercher">${ico('droite')}</button></form><div id="ca-b"></div>`;
 fermable(cam);cam.onclose=()=>{eteindre();opt.fin?.()};
 $('#ca-f').onsubmit=e=>{e.preventDefault();const q=$('#ca-q').value.trim();if(!q)return;if(isbn(q)?.faux&&!lireCode(q).livre){$('#ca-e').textContent="Ce numéro n'est pas un ISBN valide. Vérifie les chiffres.";return}opt.tape(q)}}
/* o = { titre, lu(code) : appelé pour chaque code, tape(texte), bas : boutons en plus, continu : la fenêtre reste ouverte, fin } */
async function scanner(o){fenetre();eteindre();opt=o;$('#ca-t').textContent=o.titre||'Scanner un livre';$('#ca-b').innerHTML=o.bas||'';const e=$('#ca-e');e.className='';e.textContent="Ouverture de l'appareil photo…";cam.classList.remove('flash','sans');$('#ca-q').value='';if(!cam.open)cam.showModal();$('#lampe').hidden=true;
 const vid=$('video',cam);let der='',vu=0;
 try{if(!navigator.mediaDevices?.getUserMedia)throw{name:'NotFoundError'};const[f,d]=await Promise.all([navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}}}),lire13()]);if(!cam.open||opt!=o){f.getTracks().forEach(t=>t.stop());return}
  flux=f;vid.srcObject=f;await vid.play();e.textContent='Place le code-barres dans le cadre.';const p=f.getVideoTracks()[0],L=$('#lampe');if(p.getCapabilities?.().torch){L.hidden=false;let on=false;L.onclick=()=>{on=!on;p.applyConstraints({advanced:[{torch:on}]});L.setAttribute('aria-pressed',on)}}
  while(flux===f&&cam.open){const R=await d.detect(vid).catch(()=>[]),c=R.map(r=>isbn(r.rawValue)?.ok||(lireCode(r.rawValue).livre||o.tous?r.rawValue:'')).find(Boolean),t=performance.now();
   if(c&&(c!=der||t-vu>1300)){navigator.vibrate?.(80);bip();cam.classList.remove('flash');void cam.offsetWidth;cam.classList.add('flash');
    if(!o.continu){e.textContent='Code-barres lu !';await new Promise(r=>setTimeout(r,380));if(!cam.open)return;cam.close();return o.lu(c)}
    e.textContent=await o.lu(c)||'Code-barres lu !'}
   if(c){der=c;vu=t}await new Promise(r=>setTimeout(r,160))}
 }catch(x){cam.classList.add('sans');e.textContent=x.name=='NotAllowedError'?"L'accès à l'appareil photo est refusé. Autorise-le dans le navigateur, ou tape l'ISBN.":x.name=='NotFoundError'||x.name=='OverconstrainedError'?"Pas d'appareil photo ici. Tape l'ISBN imprimé au dos du livre.":x.message||'Le scanner ne démarre pas.';$('#ca-q').focus()}}
const fermerScanner=()=>cam?.open&&cam.close();

/* ---------- Ventes faites sans réseau : gardées ici, envoyées dès qu'il revient ----------
   Chaque vente a son numéro : l'envoyer deux fois ne la compte qu'une fois. */
const noter=(k,v)=>{try{v==null?localStorage.removeItem('tv-'+k):localStorage.setItem('tv-'+k,v)}catch(e){}},lireFile=()=>{try{return JSON.parse(localStorage.getItem('tv-attente'))||[]}catch(e){return[]}};
const ecrireFile=L=>{localStorage.setItem('tv-attente',JSON.stringify(L));bande()},peutAttendre=()=>{try{return localStorage.getItem('tv-plus')=='1'}catch(e){return false}},coupure=e=>!!e&&!e.code&&/fetch|network|load failed|abort/i.test(e.message||'');
/* Le stock affiché tient compte des ventes qui attendent */
const deduire=P=>{for(const x of P.lignes){const s=stock.get(x.stock);x.ote=s?Math.min(s.quantite,x.q):0;if(s)stock.set(s.id,{...s,quantite:s.quantite-x.ote})}};
on('charge',faits=>{for(const P of lireFile())if(!faits?.includes(P.id))deduire(P)});
let vidage=null;const viderFile=tout=>vidage||=(async()=>{await null;let n=0;const I=new Set;try{for(const P of lireFile()){if(!TV.equipe||TV.coupe)break;if(P.erreur&&!tout)continue;const r=await sb.rpc('vendre_panier',{p_panier:P.id,p_lignes:P.lignes,p_le:P.le,p_force:true});if(coupure(r.error)||r.error?.code=='42501')break;
   if(r.error){ecrireFile(lireFile().map(x=>x.id==P.id?{...x,erreur:motif(r.error)}:x));continue}ecrireFile(lireFile().filter(x=>x.id!=P.id));n++;P.lignes.forEach(x=>I.add(x.stock))}}finally{vidage=null}
 if(I.size)await relireLignes([...I]).catch(()=>{});if(n){TV.dire(`Réseau retrouvé : ${pl(n,'vente')} envoyée${n>1?'s':''}.`);emettre('boutique')}})();
on('session',ok=>ok&&lireFile().length&&viderFile());on('reseau',ok=>{bande();if(ok)setTimeout(()=>{viderFile();complement()},300);else if(!plus)complement()});setInterval(()=>!TV.coupe&&lireFile().some(P=>!P.erreur)&&viderFile(),20000);
addEventListener('storage',e=>e.key=='tv-attente'&&bande());
/* Bandeau sous le menu : réseau coupé, ou ventes pas encore envoyées */
function bande(){let b=$('#reseau');const F=lireFile(),E=F.filter(P=>P.erreur).length;if(!TV.coupe&&!E)return b?.remove();if(!b){b=document.createElement('div');b.id='reseau';b.setAttribute('role','status');$('.tete')?.after(b)}
 b.innerHTML=`${ico('attention')}<span>${TV.coupe?`<b>Pas de réseau.</b> ${TV.equipe&&peutAttendre()?'Tu peux chercher et vendre : les ventes partiront toutes seules au retour du réseau.':'Tu vois la dernière copie du stock.'}${F.length?` <b>${pl(F.length,'vente')} en attente.</b>`:''}`:`${pl(E,'vente')} n'${E>1?'ont':'a'} pas pu être envoyée${E>1?'s':''}.`}</span>${F.length?'<button type="button" id="voirfile">Voir</button>':''}`}
/* Équipe : garde aussi les plans et les petites couvertures, sans se presser, pour les pages pas encore ouvertes */
let provision=false;async function provisions(){if(provision||!TV.equipe||TV.coupe||!TV.etat.pret||!navigator.serviceWorker?.controller)return;provision=true;
 if(!TV.plans){const{data}=await sb.from('vans').select('*').order('id');if(data)TV.coffre.garder('vans',data)}if(navigator.connection?.saveData)return;
 const c=await caches.open('couvertures'),deja=new Set((await c.keys()).map(r=>r.url));for(const l of[...livres.values()]){if(TV.coupe)break;if(!/^https:.*\/couvertures\//.test(l.couverture||'')||deja.has(l.couverture))continue;await fetch(l.couverture).catch(()=>{});await new Promise(f=>setTimeout(f,120))}}
on('livres',()=>setTimeout(provisions,4000));
on('plus',()=>bande());on('session',()=>bande());
document.addEventListener('click',e=>{if(e.target.closest('#voirfile')){let d=$('#dfile');if(!d){d=document.createElement('dialog');d.id='dfile';d.setAttribute('aria-labelledby','dfi-t');document.body.append(d);fermable(d)}
  d.innerHTML=`${haut('Ventes en attente','dfi-t')}<div class="pile"><ul class="nu attentes">${lireFile().map(P=>`<li><div><b>${P.lignes.map(x=>`${x.q>1?x.q+' × ':''}${esc(livres.get(x.livre)?.titre||'Article')}`).join(', ')}</b><small>${new Date(P.le).toLocaleString('fr-FR',{weekday:'long',hour:'2-digit',minute:'2-digit'})}, ${TV.euro(P.lignes.reduce((a,x)=>a+(x.prix||0)*x.q,0))}</small>${P.erreur?`<p class="alerte">${esc(P.erreur)}</p>`:''}</div><button type="button" class="rond nu-b" data-oterfile="${P.id}" aria-label="Supprimer cette vente">${ico('corbeille')}</button></li>`).join('')||'<li>Aucune vente en attente.</li>'}</ul>${TV.coupe?'':'<button type="button" class="pri grand" id="renvoyer">Envoyer maintenant</button>'}</div>`;if(!d.open)d.showModal()}
 const o=e.target.closest('[data-oterfile]');if(o){if(o.dataset.sur){annulerVente({attente:o.dataset.oterfile}).then(()=>$('#dfile').close(),TV.rate)}else{o.dataset.sur=1;o.className='grave';o.textContent='Supprimer ?'}}
 if(e.target.closest('#renvoyer')){$('#dfile').close();viderFile(true)}});

/* ---------- Ajouts à la base (base/06-boutique.sql) : tant qu'ils n'y sont pas, leurs fonctions restent cachées ---------- */
const cote=new Map,reassort=new Map,depots=new Map;let plus=false,sondee=false,canal=null;
async function complement(){if(!TV.equipe){plus=false;cote.clear();reassort.clear();depots.clear();return emettre('plus')}
 const perdu={error:{message:'network'}},[a,b,c]=TV.coupe?[perdu,perdu,{}]:await Promise.all([sb.from('reservations').select('*').is('fini_le',null).order('cree_le'),sb.from('reassort').select('*'),sb.from('stock_prive').select('stock_id,depot').not('depot','is',null)]);
 sondee=true;let D=[a.data,b.data,c.data||[]];if(a.error||b.error){if(a.error?.code||b.error?.code){plus=false;noter('plus',null);return emettre('plus')}D=await TV.coffre.lire('complement');if(!D)return emettre('plus')}else{TV.coffre.garder('complement',D);noter('plus','1')}
 const F=new Set(lireFile().flatMap(P=>P.lignes.map(x=>x.reservation)));plus=true;cote.clear();for(const r of D[0])if(!F.has(r.id))cote.set(r.id,r);reassort.clear();for(const r of D[1])reassort.set(r.livre_id,r);depots.clear();for(const d of D[2])depots.set(d.stock_id,d.depot);emettre('plus');if(a.error)return;
 /* Canal à part : demander une table absente couperait tout le direct */
 if(!canal){canal=sb.channel('boutique');for(const t of['reservations','reassort'])canal.on('postgres_changes',{event:'*',schema:'public',table:t},()=>emettre('boutique'));canal.subscribe()}}
on('session',complement);let tp;on('boutique',()=>{clearTimeout(tp);tp=setTimeout(complement,150)});

/* ---------- Vendre ---------- */
const absente=e=>e?.code=='PGRST202'||/could not find the function/i.test(e?.message||'');
const relireLignes=async I=>{const L=ok(await sb.from('stock').select('*').in('id',I));for(const i of I)if(!L.some(s=>s.id==i))stock.delete(i);for(const s of L)stock.set(s.id,s);emettre('livres')};
/* L = [{stock, livre, etat, q, prix, reservation}]. Tout passe ou rien ne bouge. Renvoie de quoi annuler */
async function vendre(L,force=false){const P={id:crypto.randomUUID(),le:new Date().toISOString(),lignes:L.map(({stock,livre,etat,q,prix,reservation})=>({stock,livre,etat,q,prix:prix??null,reservation:reservation||null}))};return envoyer(P,force)}
async function envoyer(P,force){const dem=()=>sb.rpc('vendre_panier',{p_panier:P.id,p_lignes:P.lignes,p_le:P.le,p_force:force}),r=!peutAttendre()?await dem():TV.coupe?{error:{message:'network'}}:await Promise.race([dem(),new Promise(f=>setTimeout(f,10000,{error:{message:'network'}}))]);let V={panier:P.id};
 if(peutAttendre()&&coupure(r.error)){deduire(P);ecrireFile([...lireFile(),P]);for(const x of P.lignes)if(x.reservation)cote.delete(x.reservation);emettre('livres');emettre('plus');return{attente:P.id}}
 if(absente(r.error)){V={ventes:[]};for(const x of P.lignes){const s=stock.get(x.stock),manque=x.q-(s?.quantite??0);if(manque>0){if(!force)throw new Error("Il n'y a plus assez d'exemplaires.");ok(await sb.rpc('ajuster_stock',{p_stock:x.stock,p_delta:manque,p_motif:'correction'}))}
   const v=ok(await sb.rpc('vendre',{p_stock:x.stock,p_quantite:x.q}));V.ventes.push(v);if(x.prix!=null&&x.prix!=s?.prix_vente&&(V.remis||={})&&(V.remis[v]=[s?.prix_vente??null,prive.get(x.stock)??null]))ok(await sb.rpc('corriger_vente',{p_vente:v,p_prix_vente:x.prix,p_prix_achat:prive.get(x.stock)??null}))}}
 else ok(r);
 await relireLignes([...new Set(P.lignes.map(x=>x.stock))]).catch(()=>{});if(P.lignes.some(x=>x.reservation))emettre('boutique');return V}
async function annulerVente(V,I=[]){if(V.attente){if(vidage)await vidage;const F=lireFile(),P=F.find(P=>P.id==V.attente);
  if(P){ecrireFile(F.filter(x=>x!=P));for(const x of P.lignes){const s=stock.get(x.stock);if(s)stock.set(s.id,{...s,quantite:s.quantite+(x.ote||0)})}emettre('livres');return complement()}V={panier:V.attente}}
 if(V.panier)ok(await sb.rpc('annuler_panier',{p_panier:V.panier}));else for(const v of V.ventes){const n=V.remis?.[v];/* au prix normal d'abord : l'article revient dans sa ligne */if(n)ok(await sb.rpc('corriger_vente',{p_vente:v,p_prix_vente:n[0],p_prix_achat:n[1]}));ok(await sb.rpc('annuler_vente',{p_vente:v,p_remettre:true}))}if(I.length)await relireLignes(I).catch(()=>{});emettre('boutique')}

/* Corriger une quantité, en disant pourquoi */
const RAISONS={perdu:'Perdu',abime:'Abîmé',vole:'Volé',donne:'Donné',rendu:'Rendu au distributeur',erreur:'Erreur de saisie',inventaire:'Inventaire',ecart:'Écart corrigé à la vente',annulation:'Annulation'};
async function corrigerStock(id,delta,raison){const r=await sb.rpc('corriger_stock',{p_stock:id,p_delta:delta,p_raison:raison});if(absente(r.error))ok(await sb.rpc('ajuster_stock',{p_stock:id,p_delta:delta,p_motif:'correction'}));else ok(r)}

/* La vente en cours : gardée sur cet appareil, même si on change de page */
let panier=[];try{panier=JSON.parse(localStorage.getItem('tv-panier'))||[]}catch(e){}
const garderPanier=()=>{try{localStorage.setItem('tv-panier',JSON.stringify(panier))}catch(e){}emettre('panier')};
addEventListener('storage',e=>{if(e.key=='tv-panier'){try{panier=JSON.parse(e.newValue)||[]}catch(x){panier=[]}emettre('panier')}});
/* Ajoute une ligne de stock à la vente en cours */
function auPanier(s,q=1,reservation=null){const x=panier.find(x=>x.stock==s.id&&(!reservation||x.reservation==reservation||!x.reservation));if(x){x.q=Math.min(999,x.q+q);if(reservation)x.reservation=reservation}else panier.push({stock:s.id,livre:s.livre_id,etat:s.etat,q,prix:s.prix_vente,reservation});garderPanier()}
const comptePanier=()=>panier.reduce((a,x)=>({n:a.n+x.q,t:a.t+x.q*(x.prix||0),sans:a.sans+(x.prix==null?1:0)}),{n:0,t:0,sans:0});

/* ---------- Sauvegarde : toute la base dans un fichier, rangé sur cet ordinateur ---------- */
async function sauvegarder(){const T={livres:'id',stock:'id',editeurs:'nom',vans:'id',stock_prive:'stock_id',mouvements:'id',...(plus?{reservations:'id',reassort:'livre_id',rachats:'id'}:{})},D={};
 for(const t in T)D[t]=await TV.tout(t,T[t]);const d=new Date,p=n=>String(n).padStart(2,'0'),jour=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({site:'MAMA VROOMETTE',fait_le:d.toISOString(),tables:D})],{type:'application/json'}));a.download=`sauvegarde-mama-vroomette-${jour}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 try{localStorage.setItem('tv-sauvegarde',d.toISOString())}catch(e){}return{livres:D.livres.length,ventes:D.mouvements.filter(m=>m.motif=='vente').length}}
const derniereSauvegarde=()=>{let d=null;try{d=localStorage.getItem('tv-sauvegarde')}catch(e){}if(!d)return'Jamais faite sur cet appareil';const j=Math.floor((Date.now()-new Date(d))/864e5);return j<1?"Faite aujourd'hui":j==1?'Faite hier':`Faite il y a ${j} jours`};
document.addEventListener('click',async e=>{if(!e.target.closest('#sauver'))return;try{TV.dire('Sauvegarde en cours…');const r=await sauvegarder();TV.dire(`Sauvegarde téléchargée : ${pl(r.livres,'titre')} et ${pl(r.ventes,'vente')}.`)}catch(x){TV.rate(x)}});

/* Mettre de côté : un prénom et une note, rien d'autre sur la personne */
const reservationsDe=id=>[...cote.values()].filter(r=>r.livre_id==id);
async function reserver(l,prenom,note,quantite){const r=ok(await sb.from('reservations').insert({livre_id:l.id,titre:l.titre.slice(0,400),prenom:prenom.slice(0,60),note:note?note.slice(0,300):null,quantite}).select().single());cote.set(r.id,r);emettre('plus');emettre('boutique');return r}
async function majReservation(id,m){ok(await sb.from('reservations').update(m).eq('id',id).select().single());if(m.fini_le)cote.delete(id);else cote.set(id,{...cote.get(id),...m});emettre('plus');emettre('boutique')}
/* Livres à commander : etat « voulu » ou « commande », ou « ignore » pour ne plus les proposer ; null l'enlève de la liste */
async function commander(id,etat,quantite=1){if(etat){const r={livre_id:id,etat,quantite,maj_le:new Date().toISOString()};ok(await sb.from('reassort').upsert(r).select());reassort.set(id,r)}else{ok(await sb.from('reassort').delete().eq('livre_id',id).select());reassort.delete(id)}emettre('plus');emettre('boutique')}
const etatLigne=s=>ETATS[s.etat]+(s.lieu=='depot'?`, en dépôt${depots.get(s.id)?' ('+depots.get(s.id)+')':''}`:'');

/* Étiquettes à imprimer : [[ligne de stock, nombre]], gardées jusqu'à l'impression */
const ETQ='tv-etiquettes',lireEtq=()=>{try{return new Map(JSON.parse(localStorage.getItem(ETQ)||'[]'))}catch(e){return new Map}},garderEtq=M=>{try{localStorage.setItem(ETQ,JSON.stringify([...M].filter(x=>x[1]>0)))}catch(e){}};
const etiqueter=L=>{const M=lireEtq();for(const[i,n]of L)M.set(i,Math.min(999,n));garderEtq(M);location.href='etiquettes.html'};
const PROVENANCES={particulier:'Un particulier',pro:'Un professionnel',don:'Un don',depot:'Dépôt-vente',autre:'Autre'};

Object.assign(TV,{reservationsDe,reserver,majReservation,commander,etatLigne,file:lireFile,viderFile,lireEtq,garderEtq,etiqueter,PROVENANCES,ETATS,RAISONS,corrigerStock,isbn,cle13,chiffres,codeLigne,lireCode,bip,scanner,fermerScanner,cote,reassort,depots,complement,vendre,annulerVente,auPanier,garderPanier,comptePanier,relireLignes,sauvegarder,derniereSauvegarde,absente});
Object.defineProperties(TV,{plus:{get:()=>plus},sondee:{get:()=>sondee},panier:{get:()=>panier,set:v=>{panier=v;garderPanier()}}});
if(TV.equipe)complement();
})();
