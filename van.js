/* TATA VROOMETTE : le van-librairie en 3D */
{
const{$,esc,nf,n0,sb,pl,motif}=TV,r1=v=>Math.round(v*10)/10;TV.tete('van');
let msgT;const say=t=>{$('#msg').textContent=t;clearTimeout(msgT);if(t)msgT=setTimeout(()=>$('#msg').textContent='',4000)};
if(!window.THREE||!THREE.OrbitControls)$('#msg').textContent="La bibliothèque 3D n'a pas pu se charger. Recharge la page.";else{
let mat;const X=THREE;X.ColorManagement.legacyMode=false;

/* ---------- Catalogue : s=[longueur, profondeur, hauteur] en cm ---------- */
const legs=(o,b,t,c)=>{b(o.w,t,o.d,0,o.h-t,0);for(const i of[-1,1])for(const j of[-1,1])b(3,o.h-t,3,i*(o.w/2-3),0,j*(o.d/2-3),c||'#5b4a3a')};
const doors=(o,b,y,h,n)=>{const w=o.w/n;for(let i=0;i<n;i++){b(w-1.5,h-1.5,1.2,-o.w/2+w*(i+.5),y+.7,o.d/2);b(1.2,Math.min(12,h*.3),1.5,-o.w/2+w*(i+.5)+(i%2?-1:1)*(w/2-5),y+h*.5,o.d/2+1.2,'#26343b')}};
const T={
biblio:{n:'Bibliothèque',s:[120,25,150],c:'#dcb988',b:(o,b,g)=>shelf3d(o,b,g)},
caisse:{n:'Bac de rangement',s:[40,30,25],kg:8,c:'#2f7f9e',b:(o,b)=>{b(o.w*.93,o.h*.86,o.d*.9);b(o.w,o.h*.14,o.d,0,o.h*.86,0,'#f1eee4')}},
casier:{n:'Caisse en bois',s:[50,35,30],kg:4,c:'#cf9f62',b:(o,b)=>{const{w,d,h}=o;b(w,1.5,d);for(const i of[-1,1]){b(1.5,h,d-3,i*(w/2-.75),0,0);for(let k=0;k<3;k++)b(w,h*.27,1.5,0,k*h*.36,i*(d/2-.75))}}},
present:{n:'Présentoir de face',s:[80,30,140],kg:18,c:'#dcb988',b:(o,b)=>{const{w,d,h}=o,k=Math.max(1,Math.floor(h/34)),m=Math.max(1,Math.floor(w/19)),pc=['#c8412f','#1f4e66','#e9b13b','#2f7d6b','#f3e9d2','#7a2e3a'];b(w,h,1.5,0,0,-d/2+.75);for(const i of[-1,1])b(1.5,h,d,i*(w/2-.75),0,0);for(let r=0;r<k;r++){const z=d/2-4-(d-8)*r/k,y=4+r*h/k;b(w-3,1.5,7,0,y,z-1);b(w-3,3,1,0,y+1.5,z+2);for(let i=0;i<m;i++){const q=b(14,21,2.5,(i-(m-1)/2)*(w-6)/m,y+1.6,z-2,pc[(i+r*2)%6]);q.rotation.x=-.15}}}},
murale:{n:'Étagère murale',s:[80,20,20],kg:5,c:'#dcb988',up:130,b:(o,b)=>{b(o.w,2,o.d,0,0,0);for(const i of[-1,1])b(2,o.h-2,o.d*.7,i*(o.w/2-1),2,-o.d*.15);b(o.w,4,1,0,5,o.d/2-.5,'#8a5a2b')}},
table:{n:'Table',s:[90,55,74],kg:14,c:'#cf9f62',b:(o,b)=>legs(o,b,3)},
bureau:{n:'Bureau / comptoir',s:[100,45,90],kg:25,c:'#dcb988',b:(o,b)=>{b(o.w,3,o.d,0,o.h-3,0);b(o.w-6,o.h-3,2,0,0,o.d/2-3);for(const i of[-1,1])b(2,o.h-3,o.d-4,i*(o.w/2-3),0,0);b(o.w-8,2,o.d-8,0,o.h*.45,0)}},
tabouret:{n:'Tabouret',s:[35,35,45],kg:3,c:'#c8412f',b:(o,b)=>legs(o,b,5)},
fauteuil:{n:'Fauteuil',s:[70,70,80],kg:18,c:'#2f7d6b',b:(o,b)=>{const{w,d,h}=o;b(w,h*.3,d,0,4,0);b(w*.66,h*.18,d*.75,0,h*.3+4,d*.1);b(w,h-4,d*.22,0,4,-d*.39);for(const i of[-1,1])b(w*.17,h*.66,d,i*w*.415,4,0)}},
banc:{n:'Banquette coffre',s:[120,50,45],kg:25,c:'#dcb988',b:(o,b)=>{b(o.w,o.h-9,o.d);b(o.w-1,9,o.d-1,0,o.h-9,0,'#d98038');doors(o,b,0,o.h-9,2)}},
lit:{n:'Lit',s:[190,80,45],kg:35,c:'#cf9f62',b:(o,b)=>{const{w,d,h}=o;b(w,h*.55,d);b(w-2,h*.45,d-2,0,h*.55,0,'#f4f1e8');b(w*.6,2,d,w*.19,h-1.8,0,'#2f7f9e')}},
cuisine:{n:'Bloc cuisine',s:[100,50,88],kg:35,c:'#f1eee4',b:(o,b)=>{const{w,d,h}=o;b(w-2,h-4,d-2);b(w,4,d,0,h-4,0,'#cf9f62');b(w*.32,.6,d*.6,-w*.25,h-.5,0,'#6d7f87');b(w*.36,.8,d*.6,w*.22,h-.5,0,'#26343b');doors(o,b,3,h-9,3)}},
placard:{n:'Placard haut',s:[60,45,170],kg:32,c:'#f1eee4',b:(o,b)=>{b(o.w,o.h,o.d-2);doors({...o,d:o.d-2},b,2,o.h-4,2)}},
frigo:{n:'Glacière / frigo',s:[60,40,45],kg:18,c:'#5d7079',b:(o,b)=>{b(o.w,o.h*.78,o.d);b(o.w+.5,o.h*.2,o.d+.5,0,o.h*.8,0,'#26343b');b(o.w*.3,2,1.5,0,o.h*.72,o.d/2+.5,'#f1eee4')}},
eau:{n:"Bidon d'eau",s:[25,35,40],kg:21,c:'#9fd0e2',b:(o,b)=>{b(o.w,o.h*.88,o.d);b(o.w*.25,o.h*.12,o.w*.25,0,o.h*.88,o.d*.28,'#1f4e66');b(o.w*.2,o.h*.1,o.d*.4,0,o.h*.88,-o.d*.1)}},
batterie:{n:'Batterie',s:[35,20,22],kg:25,c:'#26343b',b:(o,b)=>{b(o.w,o.h*.9,o.d);for(const i of[-1,1])b(3,o.h*.1,3,i*o.w*.35,o.h*.9,0,i<0?'#c8412f':'#5d7079')}},
tapis:{n:'Tapis',s:[160,80,1],kg:3,c:'#b4513a',b:(o,b)=>{b(o.w,o.h,o.d);b(o.w-12,.2,o.d-12,0,o.h-.1,0,'#e7c98f');b(o.w-18,.3,o.d-18,0,o.h-.1,0)}},
plante:{n:'Plante',s:[30,30,60],kg:4,c:'#c8663f',b:(o,b,g)=>{const p=(geo,c,y,x=0,z=0)=>{const q=new X.Mesh(geo,mat(c));q.position.set(x,y,z);q.castShadow=true;g.add(q)},w=Math.min(o.w,o.d);p(new X.CylinderGeometry(w*.34,w*.25,o.h*.35,20),o.c,o.h*.175);for(let i=0;i<7;i++)p(new X.IcosahedronGeometry(w*.2,1),i%2?'#3f7d4a':'#5c9a54',o.h*(.48+.06*i),Math.cos(i*2.4)*w*.22*(1-i/9),Math.sin(i*2.4)*w*.22*(1-i/9))}},
personne:{n:'Personne (échelle)',s:[46,28,172],kg:0,c:'#c8412f',b:(o,b,g)=>{const h=o.h,p=(r,l,c,x,y)=>{const q=new X.Mesh(new X.CapsuleGeometry(r,l,6,14),mat(c));q.position.set(x,y,0);q.castShadow=true;g.add(q)};for(const i of[-1,1]){p(h*.045,h*.36,'#1f4e66',i*h*.055,h*.235);p(h*.028,h*.28,o.c,i*h*.125,h*.64)}p(h*.085,h*.2,o.c,0,h*.65);p(h*.058,h*.035,'#d9a07a',0,h*.922)}},
bloc:{n:'Objet sur mesure',s:[50,50,50],kg:10,c:'#e9b13b',b:(o,b)=>b(o.w,o.h,o.d)}};
const MODES={poche:'Tout poche',gf:'Tout grand format',bd:'Tout BD',mixte:'Mixte'};

/* ---------- Zones : dans le van, dehors, ou accroché à une porte arrière ---------- */
const SOL=-68,ZONES={van:'Dans le van',ext:"À l'extérieur",pg:'Sur la porte arrière gauche',pd:'Sur la porte arrière droite'};
const cote=o=>o.zo=='pg'?-1:o.zo=='pd'?1:0,basey=o=>o.zo=='ext'?SOL:0,zone=o=>o.zo||'van',entre=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- État ---------- */
const PAL=['#1f6f8b','#c8412f','#e9b13b','#2f7d6b','#7a4fa0','#dd7c4b','#3f5fae','#b03a6b','#567518','#8a5a2b','#0b7a7a','#e08ab8'],FORM={poche:'Poche',gf:'Grand format',bd:'BD / album'},ETA={neuf:'Neuf',occ:'Occasion'},CLASSER='À classer';
const start=()=>({v:{L:330,W:185,T:185,H:183,dx:215,dw:100,dh:155,ax:105,al:85,aw:25,ah:28,pay:1000,wb:335,oa:120,pp:40},
 f:{poche:{n:'Poche',h:18,w:11,e:2,kg:.2},gf:{n:'Grand format',h:24,w:15.5,e:2.5,kg:.45},bd:{n:'BD / album',h:30,w:23,e:1.2,kg:.55},vide:{n:'Vide (bacs)',h:25,w:0,e:0,kg:0}},sec:[],
 items:[{id:1,t:'biblio',zo:'van',n:'Bibliothèque gauche',x:165,z:-80,y:0,w:330,d:25,h:153,r:0,c:'#dcb988',kg:0,m:'poche',b:4,e:1.8,dbl:1,bar:1,lv:[],cs:[]}]});
const hexa=c=>/^#[0-9a-f]{6}$/i.test(c),textes=a=>(Array.isArray(a)?a:[]).map(x=>String(x).slice(0,160)).slice(0,300),uniques=(L,f)=>{const ids=new Set;return L.map((o,i)=>{const q=f(o,i);while(ids.has(q.id))q.id++;ids.add(q.id);return q})};
const clean=s=>{const z=start(),N=(a,b)=>Number.isFinite(+a)&&a!==null?+a:b;for(const k in z.v)z.v[k]=N(s?.v?.[k],z.v[k]);for(const k in z.f)for(const j of['h','w','e','kg'])z.f[k][j]=N(s?.f?.[k]?.[j],z.f[k][j]);
 if(Array.isArray(s?.sec))z.sec=uniques(s.sec.filter(q=>q).slice(0,80),(q,i)=>({id:Math.max(1,N(q.id,i+1)|0),n:String(q.n||'Rayon').slice(0,40),c:hexa(q.c)?q.c:PAL[i%PAL.length],g:textes(q.g),st:textes(q.st),ed:textes(q.ed),f:textes(q.f).filter(k=>k in FORM),et:textes(q.et).filter(k=>k in ETA)}));
 if(Array.isArray(s?.items))z.items=uniques(s.items.filter(o=>o&&Object.hasOwn(T,o.t)).slice(0,400),(o,i)=>{const t=T[o.t],q={id:Math.max(1,N(o.id,i+1)|0),t:o.t,zo:Object.hasOwn(ZONES,o.zo)&&(o.t=='biblio'||o.zo=='ext')?o.zo:'van',n:String(o.n||t.n).slice(0,60),c:hexa(o.c)?o.c:t.c,x:N(o.x,60),z:N(o.z,0),y:N(o.y,0),w:N(o.w,t.s[0]),d:N(o.d,t.s[1]),h:N(o.h,t.s[2]),r:(N(o.r,0)%4+4)%4|0,kg:N(o.kg,t.kg||0)};
  if(o.t=='biblio')Object.assign(q,{m:MODES[o.m]||o.m=='perso'?o.m:'poche',b:entre(N(o.b,3)|0,1,20),e:N(o.e,1.8),dbl:+!!N(o.dbl,1),bar:+!!N(o.bar,1),lv:(Array.isArray(o.lv)?o.lv:[]).filter(k=>Object.hasOwn(z.f,k)).slice(0,20),cs:(Array.isArray(o.cs)?o.cs:[]).slice(0,20).map(l=>(Array.isArray(l)?l:[]).slice(0,20).map(n=>N(n,0)|0))});return q});return z};
const garde=k=>{try{return localStorage.getItem(k)}catch(e){return null}},retiens=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let S,V={},cur=1,sel=1,tab='obj',hist=[],hi=-1,RG={par:{},sec:{},van:{},ext:{}},portes={},ouv=0,U={door:1,rear:0,body:1,dim:1,ext:1,zone:'van',mode:garde('tv-mode'),pin:0,edit:null};
const it=id=>S.items.find(o=>o.id===id),F=k=>S.f[k],rayon=id=>S.sec.find(s=>s.id===id),ang=s=>s*S.v.oa*Math.PI/180*ouv,clair=c=>TV.encre(c)!='#fff';

/* ---------- Géométrie ---------- */
const hw=y=>(S.v.W-(S.v.W-S.v.T)*y/S.v.H)/2;
/* Encombrement réel ; une étagère de porte compte porte fermée */
const bb=o=>{const s=cote(o),y=o.y+basey(o);if(s){const z=s*(hw(0)-o.x);return{x0:0,x1:o.d,z0:z-o.w/2,z1:z+o.w/2,y0:y,y1:y+o.h,a:o.d,b:o.w}}const a=o.r%2?o.d:o.w,b=o.r%2?o.w:o.d;return{x0:o.x-a/2,x1:o.x+a/2,z0:o.z-b/2,z1:o.z+b/2,y0:y,y1:y+o.h,a,b}};
const ov=(p,q,k)=>p[k+0]<q[k+1]-.3&&p[k+1]>q[k+0]+.3,hits=(p,q)=>ov(p,q,'x')&&ov(p,q,'y')&&ov(p,q,'z');
const arches=()=>{const v=S.v;return v.aw&&v.ah&&v.al?[-1,1].map(s=>({t:'arch',n:'passage de roue',x:v.ax,z:s*(v.W-v.aw)/2,y:0,w:v.al,d:v.aw,h:v.ah,r:0})):[]};
const clamp=o=>{const v=S.v;
 if(cote(o)){const D=hw(0);o.r=0;o.z=0;o.w=Math.min(o.w,D-2);o.h=Math.min(o.h,v.H-2);o.y=entre(o.y,0,v.H-o.h);const m=D-hw(o.y+o.h)+1+o.w/2;o.x=entre(o.x,m,Math.max(m,D-1-o.w/2));return o}
 if(o.zo=='ext'){o.y=entre(o.y,0,Math.max(0,260-o.h));let p=bb(o);o.x=entre(o.x,p.a/2-480,v.L+260-p.a/2);o.z=entre(o.z,p.b/2-520,520-p.b/2);p=bb(o);const c=v.W/2+4;if(p.x1>-4&&p.x0<v.L+198&&p.z1>-c&&p.z0<c)[[c-p.z0,()=>o.z=c+p.b/2],[p.z1+c,()=>o.z=-c-p.b/2],[p.x1+4,()=>o.x=-4-p.a/2]].sort((a,b)=>a[0]-b[0])[0][1]();return o}
 o.y=Math.max(0,Math.min(o.y,v.H-o.h));const p=bb(o),m=Math.max(0,hw(Math.min(v.H,o.y+o.h))-p.b/2);o.x=Math.max(p.a/2,Math.min(o.x,v.L-p.a/2));o.z=Math.max(-m,Math.min(m,o.z));return o};

/* ---------- Bibliothèques : niveaux, cases et capacité ---------- */
const need=(o,l)=>l.reduce((a,k)=>a+F(k).h+1,0)+(l.length+1)*o.e;
const fit=o=>{if(o.t!='biblio')return o;const s=i=>o.m!='mixte'?o.m:i<1?'bd':i<3?'gf':'poche';if(o.m!='perso'){const l=[];while(l.length<20&&need(o,[...l,s(l.length)])<=o.h+.01)l.push(s(l.length));o.lv=l}else{o.lv=[...o.lv];while(o.lv.length&&need(o,o.lv)>o.h+.01)o.lv.pop()}
 o.cs=o.lv.map((_,i)=>Array.from({length:o.b},(_,b)=>rayon(o.cs?.[i]?.[b])?o.cs[i][b]:0));return o};
const rangs=(o,f)=>f.e&&f.w?Math.min(o.dbl?2:1,Math.floor((o.d-.5)/f.w+1e-6)):0;
function calc(o,noArch){
 const n=o.lv.length,len=(o.w-(o.b+1)*o.e)/o.b,ex=n?(o.h-need(o,o.lv))/n:0,c=[1,0,-1,0][o.r],s=[0,1,0,-1][o.r];
 const A=noArch||zone(o)!='van'?[]:arches().map(a=>{const dx=a.x-o.x,dz=a.z-o.z,x=dx*c-dz*s,z=dx*s+dz*c,w=(o.r%2?a.d:a.w)/2,d=(o.r%2?a.w:a.d)/2;return{x0:x-w,x1:x+w,z0:z-d,z1:z+d,h:a.h-o.y}});
 const R={len,N:0,kg:0,runs:[],by:{},lev:[],ys:[0],cases:[]};let y=o.e;
 o.lv.forEach((k,i)=>{const f=F(k),h=f.h+1+ex,rows=rangs(o,f),ins=Math.min(1,o.d-.5-rows*f.w),K=Array.from({length:o.b},(_,b)=>({o,i,b,k,x:-o.w/2+o.e+b*(len+o.e),y,h,rows,sg:[],cap:0,mis:[],s:o.cs?.[i]?.[b]||0}));let cnt=0;
  for(let r=0;r<rows;r++){const z1=o.d/2-ins-r*f.w,z0=z1-f.w;for(const q of K){let sg=[[q.x,q.x+len]];
   for(const a of A)if(a.h>y&&a.z0<z1-.2&&a.z1>z0+.2)sg=sg.flatMap(([i,j])=>a.x1<=i||a.x0>=j?[[i,j]]:[[i,Math.min(j,a.x0)],[Math.max(i,a.x1),j]]);
   for(const[i,j]of sg){if(j-i<1)continue;q.sg.push({x:i,x1:j,z:z1});const t=Math.floor((j-i)/f.e+1e-6);if(t>0){cnt+=t;q.cap+=t;R.runs.push({x:i,y,z:z1,f,q:t,s:q.s})}}}}
  R.cases.push(...K);R.N+=cnt;R.kg+=cnt*f.kg;if(cnt)R.by[k]=(R.by[k]||0)+cnt;R.lev.push({k,h,cnt,rows,y});y+=h+o.e;R.ys.push(y-o.e)});
 if(!n)R.ys.push(o.h-o.e);R.wood=((o.b+1)*o.e*o.h*o.d+(n+1)*o.b*len*o.e*o.d+o.w*o.h*.5)*.00055;return R}

/* ---------- Rayons : quels livres du stock vont dans quelles cases ---------- */
const RANG={bd:0,gf:1,poche:2},CRIT={g:'Genre',st:'Style',ed:"Maison d'édition",f:'Format',et:'État'};
const va=(s,b)=>(!s.g.length||s.g.includes(b.l.genre||CLASSER))&&(!s.ed.length||s.ed.includes(b.l.editeur))&&(!s.f.length||s.f.includes(b.l.format))&&(!s.et.length||s.et.includes(b.et))&&(!s.st.length||(b.l.styles||[]).some(x=>s.st.includes(x)));
/* Exemplaires en stock dans le van ou dehors, triés par format puis par auteur */
function lots(ext){const R=[];for(const s of TV.stock.values()){if(!(s.quantite>0)||(s.lieu!='van')!=ext)continue;const l=TV.livres.get(s.livre_id);if(!l)continue;const b={l,et:s.etat=='neuf'?'neuf':'occ',q:s.quantite,r:s.quantite,...TV.mesures(l)};b.s=S.sec.find(x=>va(x,b))?.id||0;R.push(b)}return R.sort((a,b)=>RANG[a.l.format]-RANG[b.l.format]||a.l.cle.localeCompare(b.l.cle))}
const libs=ext=>S.items.filter(o=>o.t=='biblio'&&(o.zo=='ext')==ext);
/* Pose dans une case les livres qui y tiennent vraiment ; renvoie le nombre posé */
function verser(c,q,ok){const prof=(c.o.d-.5)/c.rows+.2;let n=0;for(const g of c.sg)for(const b of q){if(!b.r||!ok(b)||b.h>c.h-.3||b.w>prof)continue;const m=Math.min(b.r,Math.floor((g.x1-g.x)/b.e+1e-6));if(m<1)break;c.mis.push({b,n:m,x:g.x,z:g.z});g.x+=m*b.e;b.r-=m;n+=m}return n}
function ranger(){RG={par:{},sec:{},van:{q:0,ok:0,sans:0,kg:0},ext:{q:0,ok:0,sans:0,kg:0}};for(const s of S.sec)RG.sec[s.id]={q:0,ok:0,cm:0,n:0,reste:[]};
 for(const ext of[false,true]){const z=RG[ext?'ext':'van'],L=lots(ext),C=[];for(const o of libs(ext)){const c=calc(o);RG.par[o.id]={N:0,kg:0,cases:c.cases};C.push(...c.cases)}
  for(const b of L){z.q+=b.q;if(!b.s)z.sans+=b.q}
  for(const s of S.sec){const q=L.filter(b=>b.s==s.id),c=C.filter(k=>k.s==s.id),R=RG.sec[s.id];R.n+=c.length;for(const k of c)verser(k,q,b=>b.l.format==k.k);for(const k of c)verser(k,q,()=>1);
   for(const b of q){R.q+=b.q;R.ok+=b.q-b.r;R.cm+=b.q*b.e;if(b.r)R.reste.push({t:b.l.titre,n:b.r,ext,p:!c.length?'aucune case':!c.some(k=>b.h<=k.h-.3&&b.w<=(k.o.d-.5)/k.rows+.2)?'trop grand pour ces cases':'plus de place'})}}
  for(const k of C)for(const m of k.mis){const P=RG.par[k.o.id];P.N+=m.n;P.kg+=m.n*m.b.kg;z.ok+=m.n;z.kg+=m.n*m.b.kg}}}
/* Choisit des cases libres pour un rayon : d'abord les niveaux du bon format, travée par travée */
function attribuer(s,vider=1,serre=0){if(vider)for(const o of S.items)if(o.cs)o.cs=o.cs.map(l=>l.map(n=>n==s.id?0:n));
 for(const ext of[false,true]){const L=lots(ext).filter(b=>b.s==s.id);if(!L.length)continue;const C=libs(ext).flatMap(o=>calc(o).cases.sort((a,b)=>a.b-b.b||b.i-a.i)).filter(k=>!k.s||k.s==s.id);
  for(const f of['bd','gf','poche']){const ok=b=>b.l.format==f;const A=C.filter(k=>k.s),bon=k=>k.k==f,non=k=>k.k!=f,B=C.filter(k=>!k.s),t=serre?[...A.filter(bon),...A.filter(non),...B.filter(bon),...B.filter(non)]:[...C.filter(bon),...A.filter(non),...B.filter(non)];for(const k of t){if(!L.some(b=>b.r&&ok(b)))break;if(verser(k,L,ok)&&!k.s){k.s=s.id;k.o.cs[k.i][k.b]=s.id}}}}}
/* Replace tout ; s'il manque des cases, un rayon mélange ses formats dans une même case */
function toutRanger(){const essai=serre=>{for(const o of S.items)if(o.cs)o.cs=o.cs.map(l=>l.map(()=>0));for(const s of S.sec)attribuer(s,0,serre);ranger();return RG.van.ok+RG.ext.ok},a=essai(0);if(a<RG.van.q+RG.ext.q&&essai(1)<=a)essai(0)}
/* Refait les niveaux (BD en bas, poches en haut) d'après la longueur réelle des livres */
function adapter(){for(const ext of[false,true]){const L=lots(ext),R={bd:0,gf:0,poche:0};for(const b of L)R[b.l.format]+=b.q*b.e*1.1;if(!L.length)continue;
 for(const o of libs(ext)){const cap=k=>rangs(o,F(k))*(o.w-(o.b+1)*o.e),l=[];for(;;){const k=['bd','gf','poche'].filter(k=>R[k]>0&&cap(k)>0&&need(o,[...l,k])<=o.h+.01).sort((a,b)=>R[b]-R[a])[0];if(!k)break;l.push(k);R[k]-=cap(k)}
  if(!l.length)continue;while(l.length<20&&need(o,[...l,'poche'])<=o.h+.01)l.push('poche');o.lv=l.sort((a,b)=>RANG[a]-RANG[b]);o.m='perso';fit(o)}}}

/* ---------- Bilan ---------- */
const reel=()=>U.mode=='stock',kgOf=o=>{if(o.t!='biblio')return o.kg;const c=calc(o);return(reel()?RG.par[o.id]?.kg||0:c.kg)+c.wood};
const doorBlock=o=>{const v=S.v,p=bb(o);if(o.t=='tapis'||o.t=='personne'||cote(o)||!(p.x0<v.dx+v.dw-1&&p.x1>v.dx+1))return false;return o.zo=='ext'?p.z1>0&&p.z0<v.W/2+60:p.z1>v.W/2-45&&p.y0<v.dh};
const clash=()=>{const A=[...S.items.filter(o=>o.t!='tapis'),...arches()],B=A.map(bb),R=[];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)if(hits(B[i],B[j])&&!(A[j].t=='arch'&&(A[i].t=='biblio'||A[i].t=='arch')))R.push([A[i],A[j]]);return R};
const nomPorte=o=>o.zo=='pg'?'gauche':'droite';
function bilan(){const v=S.v,P=S.items.map(o=>[o,kgOf(o)]),w=P.filter(([o])=>o.zo!='ext'),kg=w.reduce((a,[,k])=>a+k,0),ext=P.filter(([o])=>o.zo=='ext').reduce((a,[,k])=>a+k,0),m=q=>kg?w.reduce((a,[o,k])=>{const p=bb(o);return a+k*(p[q+0]+p[q+1])/2},0)/kg:0,cl=x=>Math.max(0,Math.min(1,x)),L=kg?cl(.5-m('z')/160):.5,rear=kg?cl((v.ax+v.wb-m('x'))/v.wb):.5,al=[],po={};
 for(const[a,b]of clash()){const p=cote(a)?a:cote(b)?b:null,q=p==a?b:a;al.push(p?`« ${p.n} » cogne « ${q.n} » quand la porte arrière ${nomPorte(p)} est fermée.`:`« ${a.n} » et « ${b.n} » se chevauchent.`)}
 for(const[o,k]of P){const p=bb(o),mz=hw(Math.min(v.H,p.y1));
  if(cote(o)){po[o.zo]=(po[o.zo]||0)+k;if(!o.bar)al.push(`« ${o.n} » : mets les barres de retenue, sinon les livres tombent en roulant.`)}
  else if(o.zo=='ext'){if(p.x0<0&&p.x1>-hw(0)&&Math.abs(Math.abs(o.z)-v.W/2)<p.b/2+20)al.push(`« ${o.n} » gêne l'ouverture d'une porte arrière.`)}
  else if(p.y1>v.H+.1||p.a>v.L+.1||p.b>2*mz+.1)al.push(`« ${o.n} » est trop grand pour le van.`);
  if(doorBlock(o))al.push(o.zo=='ext'?`« ${o.n} » bloque le passage de la porte latérale.`:`« ${o.n} » gêne la porte latérale.`);
  if(!cote(o)&&o.y>.5&&!T[o.t].up&&![...S.items.filter(q=>!cote(q)),...arches()].some(q=>{const b=bb(q);return q!==o&&Math.abs(b.y1-p.y0)<1&&ov(p,b,'x')&&ov(p,b,'z')}))al.push(`« ${o.n} » ne repose sur rien : à fixer à la paroi.`);
  if(o.t=='biblio'){const c=calc(o);if(c.len>90)al.push(`« ${o.n} » : ${nf(c.len)} cm entre montants, les tablettes vont plier. Ajoute des travées.`)}}
 for(const z in po)if(po[z]>v.pp)al.push(`Porte arrière ${z=='pg'?'gauche':'droite'} : ${n0(po[z])} kg, plus que les ${n0(v.pp)} kg prévus par porte.`);
 if(kg>v.pay)al.push(`Surcharge : ${n0(kg-v.pay)} kg de trop.`);if(kg>150&&(L>.65||L<.35))al.push(`Charge déportée à ${L>.5?'gauche':'droite'} : place les objets lourds en face et au sol.`);return{kg,ext,po,L,rear,al}}

/* ---------- Scène 3D ---------- */
const stage=$('#stage');let rd;try{rd=new X.WebGLRenderer({antialias:true,alpha:true})}catch(e){}
if(!rd)$('#msg').textContent="La 3D (WebGL) est désactivée sur ce navigateur.";else{
rd.outputEncoding=X.sRGBEncoding;rd.shadowMap.enabled=true;rd.shadowMap.type=X.PCFSoftShadowMap;rd.setPixelRatio(Math.min(2,devicePixelRatio));stage.prepend(rd.domElement);const cv=rd.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','Vue 3D du van. Flèches pour déplacer l\'objet sélectionné.');
const sc=new X.Scene,cam=new X.PerspectiveCamera(36,1,5,6000),gV=new X.Group,gO=new X.Group,gS=new X.Group;sc.add(gV,gO,gS,new X.HemisphereLight('#ffffff','#c9b48e',.78));
const sun=new X.DirectionalLight('#fff3dd',.8);sun.position.set(90,620,430);sun.target.position.set(150,40,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-520,right:520,top:520,bottom:-520,near:50,far:1600});sun.shadow.bias=-.0006;sun.shadow.normalBias=.6;sc.add(sun,sun.target);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new X.CanvasTexture(c);t.encoding=X.sRGBEncoding;t.anisotropy=8;return t};
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const grain=tex(512,256,c=>{c.fillStyle='#fff';c.fillRect(0,0,512,256);for(let i=0;i<150;i++){c.strokeStyle=`rgba(110,66,20,${.03+rnd()*.11})`;c.lineWidth=.5+rnd()*1.6;const y=rnd()*256,a=rnd()*7;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(170,y+a,340,y-a,512,y+rnd()*3);c.stroke()}});
const planks=tex(1024,512,c=>{c.fillStyle='#d9b481';c.fillRect(0,0,1024,512);for(let i=0;i<420;i++){c.fillStyle=`rgba(110,66,20,${rnd()*.1})`;c.fillRect(rnd()*900,rnd()*512,100+rnd()*400,1+rnd()*1.5)}c.fillStyle='rgba(70,40,10,.4)';for(let i=1;i<8;i++)c.fillRect(0,i*64,1024,2)});
const ribs=tex(1024,512,c=>{c.fillStyle='#f4f1e8';c.fillRect(0,0,1024,512);for(const x of[0,170,340,512,682,852,1006]){c.fillStyle='#e2ddcf';c.fillRect(x,0,18,512);c.fillStyle='rgba(40,50,50,.25)';c.fillRect(x+18,0,2,512)}c.fillStyle='#e2ddcf';c.fillRect(0,230,1024,16);c.fillStyle='rgba(40,50,50,.25)';c.fillRect(0,246,1024,2)});
const spine=tex(32,128,c=>{c.fillStyle='#fff';c.fillRect(0,0,32,128);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,12,32,3);c.fillRect(0,108,32,3);c.fillRect(12,30,8,48);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(0,0,3,128);c.fillRect(29,0,3,128)});
const mc={};mat=(c,m)=>mc[c+(m?'w':'')]??=new X.MeshStandardMaterial({color:c,roughness:.8,map:m||null});const eL=new X.LineBasicMaterial({color:'#10242c',transparent:true,opacity:.22}),ink=new X.LineBasicMaterial({color:'#10242c'}),red=new X.LineBasicMaterial({color:'#cf3820',depthTest:false}),wallM=new X.MeshStandardMaterial({map:ribs,roughness:.9}),bookG=new X.BoxGeometry(1,1,1).translate(0,.5,0),bm=new X.MeshStandardMaterial({roughness:.75}),bs=new X.MeshStandardMaterial({roughness:.75,map:spine});
const clear=g=>{g.traverse(q=>{if(q.geometry&&q.geometry!==bookG)q.geometry.dispose();if(q.isInstancedMesh)q.dispose()});g.clear()};
const line=(g,p,m)=>g.add(new X.LineSegments(new X.BufferGeometry().setFromPoints(p.map(a=>new X.Vector3(...a))),m));
const COL=['#f3e9d2','#fbf7ee','#c8412f','#1f4e66','#e9b13b','#2f7d6b','#7a2e3a','#dd7c4b','#26343b','#8fb9c9','#f0dfc0','#b98ba8'].map(c=>new X.Color(c));
/* Nuances d'un rayon, et étiquette au bord de la tablette */
const nu={},nuances=c=>nu[c]??=Array.from({length:9},(_,i)=>new X.Color(c).offsetHSL((i%3-1)*.012,0,(i-4)*.028)),ec={},etiquette=(s,w)=>ec[s.n+s.c+Math.round(w)]??=new X.MeshBasicMaterial({map:tex(Math.round(Math.min(2048,w*12)),34,c=>{const W=c.canvas.width;c.fillStyle=s.c;c.fillRect(0,0,W,34);c.fillStyle=clair(s.c)?'#10242c':'#fff';c.font='700 27px "Barlow Condensed",sans-serif';c.textBaseline='middle';c.fillText(s.n,10,18,W-20)})});
function shelf3d(o,b,g){const C=calc(o),W=mat(o.c,grain),{w,d,h,e}=o,K=RG.par[o.id]?.cases||[];b(w,h,.5,0,0,-d/2+.25,0,mat('#b98f5c',grain));for(let i=0;i<=o.b;i++)b(e,h,d,-w/2+e/2+i*(C.len+e),0,0,0,W);for(const y of C.ys)b(w-.3,e,d-.3,0,y,0,0,W);
 if(o.bar)for(const l of C.lev)if(l.rows)b(w,1.2,.8,0,l.y+F(l.k).h*.36,d/2+.4,'#7c4f27');
 for(const k of C.cases){const s=rayon(k.s);if(!s)continue;const q=new X.Mesh(new X.PlaneGeometry(C.len,Math.max(2.8,e+.8)),etiquette(s,C.len));q.position.set(k.x+C.len/2,k.y-e/2,d/2+.95);g.add(q)}
 const B=[];sd=11;
 if(reel())for(const k of K)for(const m of k.mis){const t=nuances(rayon(k.s)?.c||'#8fb9c9')[[...m.b.l.id].reduce((a,c)=>a+c.charCodeAt(0),0)%9];for(let j=0;j<m.n;j++)B.push([m.x+(j+.5)*m.b.e,k.y,m.z-m.b.w/2,m.b.e*.95,m.b.h,m.b.w,t])}
 else for(const r of C.runs){const t=Array.from({length:r.q},()=>.55+rnd()*.9),s=t.reduce((a,b)=>a+b,0),k=r.q*r.f.e/s,N=rayon(r.s)?nuances(rayon(r.s).c):COL;let x=r.x;for(const u of t){const th=u*k,dd=r.f.w*(.9+rnd()*.1);B.push([x+th/2,r.y,r.z-dd/2,th*.95,r.f.h*(.88+rnd()*.12),dd,N[rnd()*N.length|0]]);x+=th}}
 if(!B.length)return;const q=new X.InstancedMesh(bookG,[bm,bm,bm,bm,bs,bm],B.length),M=new X.Matrix4;B.forEach(([x,y,z,e,h,w,c],n)=>{M.makeScale(e,h,w).setPosition(x,y,z);q.setMatrixAt(n,M);q.setColorAt(n,c)});q.castShadow=q.receiveShadow=true;g.add(q)}
let obj={},box=[];
function hitbox(o,g){const q=new X.Mesh(new X.BoxGeometry(o.w,o.h,o.d));q.position.y=o.h/2;q.visible=false;q.userData.o=o;g.add(q);box.push(q)}
const pose=o=>{const g=obj[o.id],s=cote(o);if(!g)return;if(s){const a=ang(s),c=Math.cos(a),n=Math.sin(a),p=o.d/2+.6,q=-s*o.x;g.position.set(p*c+q*n,o.y,s*hw(0)-p*n+q*c);g.rotation.y=a+Math.PI/2}else{g.position.set(o.x,o.y+basey(o),o.z);g.rotation.y=o.r*Math.PI/2}};
function buildObj(){clear(gO);obj={};box=[];for(const o of S.items){if(o.zo=='ext'&&!U.ext)continue;const g=new X.Group;T[o.t].b(o,(w,h,d,x=0,y=0,z=0,c,m)=>{const G=new X.BoxGeometry(w,h,d),q=new X.Mesh(G,m||mat(c||o.c));q.position.set(x,y+h/2,z);q.castShadow=q.receiveShadow=true;q.add(new X.LineSegments(new X.EdgesGeometry(G),eL));g.add(q);return q},g);hitbox(o,g);gO.add(g);obj[o.id]=g;pose(o)}
 for(const a of arches()){const{w:l,h,d}=a,s=new X.Shape;s.moveTo(-l/2,0);s.lineTo(-l/2,h*.3);s.quadraticCurveTo(-l/2,h,-l*.2,h);s.lineTo(l*.2,h);s.quadraticCurveTo(l/2,h,l/2,h*.3);s.lineTo(l/2,0);const g=new X.Group,q=new X.Mesh(new X.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mat('#8d9ba1'));q.position.z=-d/2;q.castShadow=q.receiveShadow=true;g.add(q);hitbox(a,g);g.position.set(a.x,0,a.z);gO.add(g)}}
function buildVan(){clear(gV);const v=S.v,{L,W,H}=v;
 const quad=(p,inw,m,uv,g=gV)=>{const V=p.map(a=>new X.Vector3(...a));let ix=[0,1,2,0,2,3];if(V[1].clone().sub(V[0]).cross(V[3].clone().sub(V[0])).dot(new X.Vector3(...inw))<0)ix=ix.reverse();const G=new X.BufferGeometry().setFromPoints(V);G.setAttribute('uv',new X.Float32BufferAttribute(uv.flat(),2));G.setIndex(ix);G.computeVertexNormals();const q=new X.Mesh(G,m);q.receiveShadow=true;g.add(q);line(g,[p[0],p[1],p[1],p[2],p[2],p[3],p[3],p[0]],ink)};
 const side=(s,x0,x1,y0,y1,off=0)=>x1>x0&&y1>y0&&quad([[x0,y0,s*(hw(y0)+off)],[x1,y0,s*(hw(y0)+off)],[x1,y1,s*(hw(y1)+off)],[x0,y1,s*(hw(y1)+off)]],[0,0,-s],wallM,[[x0/L,y0/H],[x1/L,y0/H],[x1/L,y1/H],[x0/L,y1/H]]);
 const fl=new X.Mesh(new X.BoxGeometry(L,3,W),mat('#ffffff',planks));fl.position.set(L/2,-1.5,0);fl.receiveShadow=true;gV.add(fl);
 const d1=Math.min(L,v.dx+v.dw),dh=Math.min(H,v.dh);side(-1,0,L,0,H);side(1,0,v.dx,0,H);side(1,d1,L,0,H);side(1,v.dx,d1,dh,H);const sh=U.door?-v.dw*.96:0;side(1,v.dx+sh,d1+sh,0,dh,U.door?6:0);
 const u4=[[0,0],[1,0],[1,1],[0,1]];quad([[L,0,-hw(0)],[L,0,hw(0)],[L,H,hw(H)],[L,H,-hw(H)]],[-1,0,0],wallM,u4);quad([[0,H,-hw(H)],[L,H,-hw(H)],[L,H,hw(H)],[0,H,hw(H)]],[0,-1,0],wallM,u4);
 for(const s of[-1,1]){const g=new X.Group;g.position.z=s*hw(0);quad([[0,0,0],[0,0,-s*hw(0)],[0,H,-s*hw(0)],[0,H,-s*(hw(0)-hw(H))]],[1,0,0],wallM,[[0,0],[.5,0],[.5,1],[0,1]],g);g.rotation.y=ang(s);portes[s]=g;gV.add(g)}
 const gr=new X.Mesh(new X.PlaneGeometry(3000,3000),new X.ShadowMaterial({opacity:.2}));gr.rotation.x=-Math.PI/2;gr.position.y=-68;gr.receiveShadow=true;gV.add(gr);
 if(!U.body)return;const pt='#f4efe2',add=(G,c,x,y,z,ry=0,rx=0)=>{const q=new X.Mesh(G,mat(c));q.position.set(x,y,z);q.rotation.set(rx,ry,0);q.castShadow=q.receiveShadow=true;gV.add(q);return q};
 const ext=(p,d)=>new X.ExtrudeGeometry(new X.Shape(p.map(a=>new X.Vector2(...a))),{depth:d,bevelEnabled:false}),D=W+6;
 add(new X.BoxGeometry(L,20,D),pt,L/2,-13.2,0);add(new X.BoxGeometry(6,9,D+4),'#39464c',-3,-20,0);
 const cabG=ext([[2,-23],[188,-23],[194,10],[188,52],[122,74],[70,H*.78],[58,H],[2,H+3]],D);const cab=add(cabG,pt,L,0,-D/2);cab.add(new X.LineSegments(new X.EdgesGeometry(cabG,20),eL));
 for(const s of[-1,1]){const z=s*D/2+(s>0?0:-.6);add(ext([[14,78],[108,78],[66,H*.74],[14,H*.74]],.6),'#2b4450',L,0,z);line(gV,[[L+10,-15,s*D/2+s],[L+10,H*.8,s*D/2+s],[L+10,40,s*D/2+s],[L+118,40,s*D/2+s],[L+118,74,s*D/2+s],[L+118,-5,s*D/2+s]],eL);
  add(new X.CylinderGeometry(9,9,4,24),'#fff3c4',L+191,30,s*(D/2-24),0,0).rotation.z=Math.PI/2;
  for(const x of[v.ax,v.ax+v.wb]){add(new X.CylinderGeometry(33,33,21,36),'#222b2f',x,-35,s*(D/2-9),0,Math.PI/2);add(new X.CylinderGeometry(17,17,22,24),'#c9d2d5',x,-35,s*(D/2-9),0,Math.PI/2)}}
 const a=[122,74],b=[70,H*.78],ws=new X.Mesh(new X.PlaneGeometry(D-22,Math.hypot(a[0]-b[0],a[1]-b[1])*.84),mat('#2b4450')),an=Math.atan2(a[0]-b[0],b[1]-a[1]);ws.position.set(L+(a[0]+b[0])/2+Math.cos(an)*.8,(a[1]+b[1])/2+Math.sin(an)*.8,0);ws.rotation.set(0,Math.PI/2,0);ws.rotateX(-an);gV.add(ws);add(new X.BoxGeometry(8,12,D+4),'#39464c',L+193,-17,0)}
/* Ouvre ou ferme les portes arrière ; leurs étagères tournent avec elles */
const calme=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;let ouvN=0;
function tourner(){for(const s of[-1,1])if(portes[s])portes[s].rotation.y=ang(s);for(const o of S.items)if(cote(o))pose(o);drawSel()}
function ouvrir(k){U.rear=k;const a=ouv,t0=performance.now(),id=++ouvN;(function pas(t){const q=calme()?1:entre((t-t0)/600,0,1);ouv=a+(k-a)*q*q*(3-2*q);tourner();if(q<1&&id==ouvN)requestAnimationFrame(pas)})(t0)}

/* Cotes et sélection */
let labs=[];const lab=(t,x,y,z,g)=>labs.push({t,v:new X.Vector3(x,y,z),g});
function drawSel(){clear(gS);labs=[];const v=S.v,{L,W,H}=v,o=it(sel),z=W/2+16;
 if(U.dim){line(gS,[[0,-3,z],[L,-3,z],[0,-3,W/2],[0,-3,z+5],[L,-3,W/2],[L,-3,z+5],[-16,-3,-W/2],[-16,-3,W/2],[0,-3,-W/2],[-20,-3,-W/2],[0,-3,W/2],[-20,-3,W/2],[-12,0,-W/2],[-12,H,-W/2],[0,H,-W/2],[-17,H,-W/2]],ink);lab(nf(L)+' cm',L*.45,-3,z);lab(nf(W)+' cm',-16,-3,0);lab(nf(H)+' cm',-12,H/2,-W/2)}
 const bad=new Set(clash().flat().filter(q=>q.id));for(const q of S.items){const g=obj[q.id];if(!g||q!==o&&!bad.has(q))continue;const l=new X.LineSegments(new X.EdgesGeometry(new X.BoxGeometry(q.w+1,q.h+1,q.d+1)),red);l.position.copy(g.position);l.position.y+=q.h/2;l.quaternion.copy(g.quaternion);l.renderOrder=9;gS.add(l)}
 const sg=(a,b,d)=>{if(d>.6){line(gS,[a,b],red);lab(nf(d)+' cm',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1)}};
 if(o&&U.dim&&o.zo=='ext'){const p=bb(o),c=W/2,y=p.y0+Math.min(o.h/2,40),x=entre(o.x,0,L);if(p.z0>=c)sg([x,y,c],[x,y,p.z0],p.z0-c);else if(p.z1<=-c)sg([x,y,p.z1],[x,y,-c],-c-p.z1);else if(p.x1<=0)sg([p.x1,y,o.z],[0,y,o.z],-p.x1)}
 else if(o&&U.dim&&!cote(o)){const p=bb(o),oth=[...S.items.filter(q=>q!==o&&q.t!='tapis'&&q.zo!='ext'),...arches()].map(bb),y=p.y0+Math.min(o.h/2,40),h=hw(y),g=(k,e,ax,ay)=>{let m=e;for(const q of oth)if(ov(p,q,ax)&&ov(p,q,ay)){if(k[1]=='0'&&q[k[0]+1]<=p[k]+.3)m=Math.max(m,q[k[0]+1]);if(k[1]=='1'&&q[k[0]+0]>=p[k]-.3)m=Math.min(m,q[k[0]+0])}return m};
  const a=g('x0',0,'y','z'),b=g('x1',L,'y','z'),c=g('z0',-h,'x','y'),d=g('z1',h,'x','y'),u=g('y1',H,'x','z');sg([a,y,o.z],[p.x0,y,o.z],p.x0-a);sg([p.x1,y,o.z],[b,y,o.z],b-p.x1);sg([o.x,y,c],[o.x,y,p.z0],p.z0-c);sg([o.x,y,p.z1],[o.x,y,d],d-p.z1);sg([o.x,p.y1,p.z1],[o.x,u,p.z1],u-p.y1)}
 $('#lab').innerHTML=labs.map(l=>`<span${l.g?' class=g':''}>${l.t}</span>`).join('');inv()}

/* ---------- Caméra ---------- */
let drag=null;cv.addEventListener('pointerdown',down);const oc=new X.OrbitControls(cam,cv);oc.maxPolarAngle=Math.PI*.6;oc.minDistance=30;oc.maxDistance=2500;let view='3D',free=false,raf=0,twn=0;oc.addEventListener('change',inv);oc.addEventListener('start',()=>{free=true;twn++});
function inv(){raf||=requestAnimationFrame(draw)}
function draw(){raf=0;rd.render(sc,cam);const w=stage.clientWidth,h=stage.clientHeight,e=$('#lab').children;labs.forEach((l,i)=>{const p=l.v.clone().project(cam);if(e[i])e[i].style.transform=p.z>1?'translate(-999px,0)':`translate(${(p.x+1)*w/2}px,${(1-p.y)*h/2}px) translate(-50%,-50%)`})}
const VIEWS={'3D':[-.5,.62,1],Dessus:[0,1,.001],'Arrière':[-1,.1,0],'Côté':[0,.06,1],'Intérieur':0};
function go(n,quick,dir){view=n;free=false;const{L,W,H}=S.v,d=dir||VIEWS[n];let p,t;cam.fov=d?36:68;cam.updateProjectionMatrix();
 if(d){const wide=U.body&&cam.aspect>1.3&&n!='Arrière'&&!dir,E=U.ext&&!dir?S.items.filter(o=>o.zo=='ext').map(bb):[],mi=(k,v)=>Math.min(v,...E.map(p=>p[k]-6)),ma=(k,v)=>Math.max(v,...E.map(p=>p[k]+6)),re=U.rear?1:0,x0=mi('x0',re?-W/2-4:-16),x1=ma('x1',dir?L*.4:wide?L+190:L+8),y0=n=='Dessus'?0:U.body||E.length?-60:-8,z0=mi('z0',-W/2-5-re*40),z1=ma('z1',W/2+16+re*28);t=new X.Vector3((x0+x1)/2,(y0+H)/2,(z0+z1)/2);const f=new X.Vector3(...d).normalize(),r=new X.Vector3(0,1,0).cross(f).normalize(),u=f.clone().cross(r),tv=Math.tan(cam.fov*Math.PI/360),th=tv*cam.aspect;let k=0;for(const x of[x0,x1])for(const y of[y0,H])for(const z of[z0,z1]){const c=new X.Vector3(x,y,z).sub(t),q=c.dot(f);k=Math.max(k,q+Math.abs(c.dot(r))/th,q+Math.abs(c.dot(u))/tv)}p=t.clone().addScaledVector(f,k*1.13)}
 else{p=new X.Vector3(L*.08,Math.min(155,H-15),W*.3);t=new X.Vector3(L*.55,H*.5,-W*.25)}
 const a=cam.position.clone(),b=oc.target.clone(),id=++twn,t0=performance.now(),set=k=>{cam.position.lerpVectors(a,p,k);oc.target.lerpVectors(b,t,k);oc.update();inv()};
 if(quick||calme())set(1);else requestAnimationFrame(function s(now){if(id!=twn)return;const k=Math.min(1,Math.max(0,(now-t0)/420));set(k*k*(3-2*k));if(k<1)requestAnimationFrame(s)});bar()}
/* Se place derrière le van pour voir l'étagère d'une porte */
const voirPorte=s=>{ouvrir(1);go('Arrière',0,[-1,.3,-s*.75]);free=true};
const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();free?inv():go(view,1)};

/* ---------- Souris / tactile ---------- */
const ray=new X.Raycaster,pln=new X.Plane(new X.Vector3(0,1,0)),cast=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam)},onY=y=>{pln.constant=-y;return ray.ray.intersectPlane(pln,new X.Vector3)};
/* Point visé dans le plan d'une porte : distance à la charnière et hauteur */
const surPorte=o=>{const s=cote(o),a=ang(s),h=new X.Vector3(0,0,s*hw(0)),q=ray.ray.intersectPlane(new X.Plane().setFromNormalAndCoplanarPoint(new X.Vector3(Math.cos(a),0,-Math.sin(a)),h),new X.Vector3);if(!q)return null;q.sub(h);return{x:-s*(q.x*Math.sin(a)+q.z*Math.cos(a)),y:q.y,z:0}};
const vise=o=>cote(o)?surPorte(o):onY(o.y+basey(o));
function down(e){if(e.button)return;cast(e);const h=ray.intersectObjects(box)[0],o=h?.object.userData.o;drag={x:e.clientX,y:e.clientY,hit:o?.id?o:null};if(o?.id&&o.id===sel){const p=vise(o);if(p){Object.assign(drag,{o,dx:o.x-p.x,dy:o.y-p.y,dz:o.z-p.z});oc.enabled=false;cv.setPointerCapture(e.pointerId)}}}
cv.addEventListener('pointermove',e=>{if(!drag||!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;drag.mv=1;const o=drag.o;if(!o)return;cast(e);
 if(cote(o)){const p=surPorte(o);if(p){o.x=Math.round(p.x+drag.dx);o.y=Math.round(p.y+drag.dy);clamp(o);pose(o);drawSel()}return}
 const ext=o.zo=='ext',oth=box.filter(q=>q.userData.o!==o&&zone(q.userData.o)==zone(o)),h=ray.intersectObjects(oth)[0];
 if(!T[o.t].up||ext){if(!h)o.y=0;else if(h.face.normal.y>.5){const q=h.object.userData.o,y=q.y+q.h;if(y+o.h<=(ext?260:S.v.H+.1))o.y=y}}
 const p=onY(o.y+basey(o));if(!p)return;o.x=Math.round(p.x+drag.dx);o.z=Math.round(p.z+drag.dz);const b=bb(o),sn=(k,lo,hi)=>{let m=5,r=0;for(const c of[lo,hi,...oth.flatMap(q=>{const w=bb(q.userData.o);return ov(b,w,'y')||Math.abs(w.y1-b.y0)<1?[w[k+0],w[k+1]]:[]})])for(const s of[c-b[k+0],c-b[k+1]])if(Math.abs(s)<m){m=Math.abs(s);r=s}o[k]+=r};sn('x',ext?-4:0,S.v.L);const c=S.v.W/2+(ext?4:0);sn('z',-c,c);clamp(o);pose(o);drawSel()});
const up=()=>{if(!drag)return;const d=drag;drag=null;oc.enabled=true;if(d.mv&&d.o)commit();else if(!d.mv)pick(d.hit?.id??null)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function pick(id){sel=id;if(id)tab='obj';drawSel();panel()}

/* ---------- Placement ---------- */
const freeAt=o=>{const p=bb(o);return![...S.items.filter(q=>q!==o&&q.id!==o.id&&q.t!='tapis'),...arches()].some(q=>hits(p,bb(q)))};
function put(o,sur){const v=S.v;if(sur){const p=bb(sur),q=bb(o);o.y=sur.y+sur.h;o.z=sur.z<=0?p.z0+q.b/2:p.z1-q.b/2;for(let x=Math.min(sur.x,p.x0+q.a/2);x<=Math.max(sur.x,p.x1-q.a/2)+.01;x++){o.x=x;clamp(o);if(freeAt(o))return}o.x=sur.x;clamp(o);return}
 if(cote(o)){const D=hw(0);let m=null;o.y=Math.round((v.H-Math.min(o.h,v.H-2))/2);clamp(o);for(let u=o.w/2+1;u<=D-1-o.w/2+.01;u+=.5){o.x=u;clamp(o);if(freeAt(o)&&(m===null||Math.abs(o.x-D/2)<Math.abs(m-D/2)))m=o.x}o.x=m??D/2;clamp(o);return}
 if(o.zo=='ext'){o.y=0;const c=v.W/2+22;for(const[r,s]of[[0,1],[2,-1]]){o.r=r;const b=bb(o);for(let x=v.dx-12-b.a/2;x>=b.a/2-40;x-=5){o.x=x;o.z=s*(c+b.b/2);clamp(o);if(freeAt(o)&&!doorBlock(o))return}}o.r=3;for(let x=-190;x>-460;x-=20)for(const z of[0,-130,130,-260,260]){o.x=x;o.z=z;clamp(o);if(freeAt(o))return}return}
 o.y=T[o.t].up||0;for(const s of o.t=='personne'||o.t=='tapis'?[0]:[1,0,-1]){o.r=s>0?2:0;const b=bb(o).b;for(let x=v.L-o.w/2;x>=o.w/2;x-=5){o.x=x;o.z=s*(v.W-b)/2;clamp(o);if(freeAt(o)&&!doorBlock(o))return}}o.x=v.L/2;o.z=0;clamp(o)}
const nid=L=>Math.max(0,...L.map(o=>o.id))+1,fige=x=>JSON.parse(JSON.stringify(x));

/* ---------- Rayons : création ---------- */
function options(e){const c={g:new Map,st:new Map,ed:new Map,f:new Map,et:new Map},p=(k,v,n)=>v&&c[k].set(v,(c[k].get(v)||0)+n);for(const s of TV.stock.values()){const l=TV.livres.get(s.livre_id),q=s.quantite;if(!l||!q)continue;p('g',l.genre||CLASSER,q);for(const x of l.styles||[])p('st',x,q);p('ed',l.editeur,q);p('f',l.format,q);p('et',s.etat=='neuf'?'neuf':'occ',q)}
 if(e)for(const k in c)for(const v of e[k])if(!c[k].has(v))c[k].set(v,0);return Object.fromEntries(Object.entries(c).map(([k,m])=>[k,[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'))]))}
const nomVal=(k,v)=>k=='f'?FORM[v]:k=='et'?ETA[v]:v,resume=s=>Object.keys(CRIT).filter(k=>s[k].length).map(k=>s[k].length>3?`${s[k].length} choix (${CRIT[k].toLowerCase()})`:s[k].map(v=>nomVal(k,v)).join(' ou ')).join(', ')||'Tout ce qui n\'est dans aucun rayon au-dessus';
const nomAuto=s=>(Object.keys(CRIT).flatMap(k=>s[k].slice(0,2).map(v=>nomVal(k,v))).slice(0,2).join(' ')||'Divers').slice(0,40),couleurLibre=()=>PAL.find(c=>!S.sec.some(s=>s.c==c))||PAL[S.sec.length%PAL.length];
const brouillon=c=>({id:0,n:'',c:couleurLibre(),...Object.fromEntries(Object.keys(CRIT).map(k=>[k,textes(c?.[k])]))});
function compter(e){let van=0,ext=0;for(const s of TV.stock.values()){const l=TV.livres.get(s.livre_id);if(l&&s.quantite>0&&va(e,{l,et:s.etat=='neuf'?'neuf':'occ'}))s.lieu=='van'?van+=s.quantite:ext+=s.quantite}return`${pl(van,'livre')} dans le van, ${n0(ext)} dehors`}
const montrer=()=>{U.mode='stock';retiens('tv-mode','stock')};

/* ---------- Actions ---------- */
const act={
 ou:z=>{U.zone=z;panel();if(z=='pg'||z=='pd')voirPorte(z=='pg'?-1:1)},
 add:t=>{const k=T[t],zo=t=='biblio'||U.zone=='ext'?U.zone:'van',p=zo=='pg'||zo=='pd',o={id:nid(S.items),t,zo,n:p?'Étagère de porte':k.n,x:0,z:0,y:0,w:p?60:zo=='ext'?k.s[0]:Math.min(k.s[0],S.v.L),d:p?14:k.s[1],h:p?Math.min(120,S.v.H-10):zo=='ext'?k.s[2]:Math.min(k.s[2],S.v.H),r:0,c:k.c,kg:k.kg||0};if(t=='biblio')Object.assign(o,{m:'poche',b:p?1:2,e:p?1.5:1.8,dbl:p?0:1,bar:1,lv:[],cs:[]});fit(o);put(o);S.items.push(o);sel=o.id;tab='obj';if(zo=='ext')U.ext=1;commit();if(p)voirPorte(cote(o));say(`${o.n} : glisse l'objet pour le placer.`)},
 dup:()=>{const o=it(sel);if(!o)return;const q=fige(o),a=bb(o).a;q.id=nid(S.items);if(cote(o)){q.zo=o.zo=='pg'?'pd':'pg';clamp(q)}else{const e=o.zo=='ext';for(const x of[o.x+a,o.x-a]){q.x=x;if((e||x-a/2>=-.1&&x+a/2<=S.v.L+.1)&&freeAt(q))break;q.x=NaN}if(isNaN(q.x)){q.x=o.x;const y=o.y;put(q);if(T[q.t].up&&!e)q.y=y}}S.items.push(q);sel=q.id;commit();if(cote(q))voirPorte(cote(q))},
 del:()=>{const o=it(sel);if(!o)return;S.items=S.items.filter(q=>q!==o);sel=null;commit();say(`${o.n} supprimé. « Annuler » pour le remettre.`)},
 rot:()=>{const o=it(sel);if(!o||cote(o))return;o.r=(o.r+1)%4;clamp(o);commit()},
 none:()=>pick(null),sel:i=>{pick(+i);const o=it(+i);if(cote(o)&&!U.rear)voirPorte(cote(o));if(o.zo=='ext'&&!U.ext)act.tog('ext')},tab:t=>{tab=t;U.edit=null;panel()},
 mode:m=>{it(sel).m=m;fit(it(sel));commit()},
 lvl:n=>{const o=it(sel),k=o.lv[o.lv.length-1]||'poche';o.m='perso';if(+n>0){if(need(o,[...o.lv,k])>o.h){say('Plus assez de hauteur pour un niveau de plus.');return}o.lv=[...o.lv,k]}else o.lv=o.lv.slice(0,-1);fit(o);commit()},
 view:n=>go(n),tog:k=>{if(k=='rear')ouvrir(U.rear?0:1);else{U[k]^=1;if(k=='ext')buildObj();else if(k!='dim')buildVan();drawSel()}if(k=='ext'||!free)go(view);bar()},
 montre:m=>{U.mode=m;retiens('tv-mode',m);refresh()},
 rayNew:()=>{U.edit=brouillon();panel()},rayEdit:i=>{U.edit=fige(rayon(+i));panel()},rayNo:()=>{U.edit=null;panel()},
 rayOk:()=>{const e=U.edit,neuf=!e.id;e.n=e.n.trim()||nomAuto(e);if(neuf){e.id=nid(S.sec);S.sec.push(e)}else S.sec=S.sec.map(s=>s.id==e.id?e:s);U.edit=null;attribuer(e);montrer();commit();const R=RG.sec[e.id];say(!R.q?`« ${e.n} » est créé. Aucun livre du stock n'y correspond encore.`:R.ok==R.q?`« ${e.n} » : ${pl(R.q,'livre')}, tout est rangé.`:`« ${e.n} » : ${pl(R.q-R.ok,'livre')} sans place.`)},
 raySup:i=>{const s=rayon(+i);S.sec=S.sec.filter(q=>q!==s);S.items.forEach(fit);U.edit=null;commit();say(`Rayon « ${s.n} » supprimé. « Annuler » pour le remettre.`)},
 rayAuto:i=>{attribuer(rayon(+i));montrer();commit()},rayHaut:i=>{const k=S.sec.findIndex(s=>s.id==i);if(k>0)S.sec.splice(k-1,0,S.sec.splice(k,1)[0]);commit()},
 rayTout:()=>{toutRanger();montrer();commit();say('Tous les rayons sont replacés.')},
 rayPar:k=>{for(const[v]of options()[k].slice(0,40)){const s={...brouillon({[k]:[v]}),id:nid(S.sec),n:nomVal(k,v).slice(0,40)};S.sec.push(s)}toutRanger();montrer();commit()},
 adapter:()=>{adapter();toutRanger();montrer();commit();say('Niveaux adaptés à tes livres. « Annuler » pour revenir.')},
 caseR:v=>{const[i,b]=v.split('-').map(Number),o=it(sel);o.cs=o.cs.map(l=>[...l]);o.cs[i][b]=o.cs[i][b]==U.pin?0:U.pin;commit()},
 vans:()=>{majVans();$('#dvans').showModal()},fermeV:()=>$('#dvans').close(),slot:i=>{$('#dvans').close();changer(+i)},
 copier:()=>TV.exiger(()=>{const i=+$('#p-vers').value,v=V[i],n=(V[cur].nom+' (copie)').slice(0,40);remplacer(i,v.plan?v.nom:n,fige(S),`Copié dans l'emplacement ${i}.`)}),
 vider:(_,b)=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmer';return}TV.exiger(()=>remplacer(cur,'Van '+cur,null,'Emplacement vidé. L\'ancienne version reste dans l\'historique.'))},
 histo:()=>TV.exiger(historique),restaurer:async i=>{const{data:h,error}=await sb.from('vans_historique').select('*').eq('id',i).single();if(error)return say(motif(error));remplacer(cur,h.nom,h.plan,'Version restaurée.')},
 importer:()=>TV.exiger(()=>{const p=anciens[+$('#p-vieux').value];remplacer(cur,String(p.name||'Plan').slice(0,40),clean(p.s),'Ancien plan importé.')}),
 entrer:()=>TV.connexion()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a]?.(b.dataset.v,b)});
function undo(n){const j=hi+n;if(!hist[j])return;hi=j;S=JSON.parse(hist[j]);if(!it(sel))sel=null;U.edit=null;save();refresh()}$('#undo').onclick=()=>undo(-1);$('#redo').onclick=()=>undo(1);
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.target.closest?.('dialog'))return;const k=e.key,c=e.ctrlKey||e.metaKey;if(c&&/^[zy]$/i.test(k)){e.preventDefault();return undo(/y/i.test(k)||e.shiftKey?1:-1)}if(c)return;const o=it(sel);if(!o)return;const st=e.shiftKey?10:1,dir={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];
 if(dir){if(e.target.closest('aside,#bar,.tete'))return;e.preventDefault();if(cote(o)){o.y+=dir[1]*st;o.x+=dir[0]*st*-cote(o)}else{const f=oc.target.clone().sub(cam.position);let q=Math.abs(f.x)>Math.abs(f.z)?[Math.sign(f.x),0]:[0,Math.sign(f.z)];o.x+=st*(dir[1]*q[0]-dir[0]*q[1]);o.z+=st*(dir[1]*q[1]+dir[0]*q[0])}}else if(k=='PageUp'||k=='PageDown'){e.preventDefault();o.y+=k=='PageUp'?st:-st}else if(k=='r'||k=='R')return act.rot();else if(k=='d'||k=='D')return act.dup();else if(k=='Delete'||k=='Backspace')return act.del();else if(k=='Escape')return pick(null);else return;clamp(o);commit()});

/* ---------- Formulaires ---------- */
document.addEventListener('change',e=>{const el=e.target,[g,k,j]=(el.id||'').split('-'),v=S?.v,o=S&&it(sel),num=parseFloat(String(el.value).replace(',','.')),ck=el.type=='checkbox';if(!S)return;
 const bad=()=>{say('Valeur non valide.');panel()};
 if(g=='rc'){const a=U.edit[k],x=U.opt[k][+j][0];U.edit[k]=el.checked?[...a,x]:a.filter(y=>y!==x);$('#r-n').placeholder=nomAuto(U.edit);$('#r-nb').textContent=compter(U.edit);return}
 if(g=='r'){if(k=='n')U.edit.n=el.value.slice(0,40);else if(k=='c')U.edit.c=el.value;return}
 if(g=='pin'){U.pin=+el.value;return}
 if(g=='v'){if(!(num>=0)||('LWHT'.includes(k)&&num<50)||(k=='wb'&&num<100)||k=='oa'&&(num<45||num>270))return bad();const old=v[k];v[k]=num;if(k=='T')v.T=Math.min(num,v.W);if(k=='W'){if(v.T>=old||v.T>num)v.T=num;for(const q of S.items)q.z+=Math.sign(q.z)*(num-old)/2}
  for(const q of S.items){if(k=='L'&&zone(q)=='van'&&!(q.r%2)&&Math.abs(q.w-old)<.6)q.w=num;if(k=='H'&&q.t=='biblio'&&q.zo!='ext')q.h=Math.max(25,num-(old-q.h));clamp(fit(q))}free=false}
 else if(g=='f'){if(!(num>0))return bad();S.f[k][j]=num;S.items.forEach(fit)}
 else if(g=='lv'&&o){const n=o.lv.length;o.lv=[...o.lv];o.lv[+k]=el.value;o.m='perso';fit(o);if(o.lv.length<n)say(`${pl(n-o.lv.length,'niveau retiré').replace('niveaus','niveaux')} pour tenir en hauteur.`)}
 else if(g=='on'&&o)put(o,it(+el.value));
 else if(g=='p'){if(k!='name')return;V[cur].nom=el.value.trim().slice(0,40)||'Van '+cur}
 else if(g=='o'&&o){const p=bb(o);if(k=='zo'){const av=cote(o);o.zo=el.value;if(cote(o)){o.w=Math.min(o.w,hw(0)-6);o.d=Math.min(o.d,20);if(!av&&o.b>1)o.b=Math.max(1,Math.round(o.w/60))}fit(o);put(o);if(o.zo=='ext')U.ext=1;free=false;commit();if(cote(o))voirPorte(cote(o));return}
  if(k=='n')o.n=el.value.trim().slice(0,60)||T[o.t].n;else if(k=='c')o.c=el.value;else if(ck)o[k]=+el.checked;else{if(!(num>=0)&&!(o.zo=='ext'&&'xz'.includes(k)&&Number.isFinite(num))||('wdhbe'.includes(k)&&!(num>0)))return bad();if(k=='x')o.x=cote(o)?num+o.w/2:num+p.a/2;else if(k=='z')o.z=num-v.W/2+p.b/2;else if(k=='b')o.b=Math.min(20,Math.max(1,Math.round(num)));else{o[k]=num;
   const q=bb(o);if('wd'.includes(k)&&zone(o)=='van'){if(p.z0<=-v.W/2+.6)o.z=-v.W/2+q.b/2;else if(p.z1>=v.W/2-.6)o.z=v.W/2-q.b/2;if(p.x0<=.6)o.x=q.a/2;else if(p.x1>=v.L-.6)o.x=v.L-q.a/2}}}clamp(fit(o))}
 else return;commit()});
const fld=(id,l,v,u='cm')=>`<label for="${id}">${l}${u?` (${u})`:''}<input id="${id}" type="number" step="any" inputmode="decimal" value="${r1(v*10)/10}"></label>`,btn=(a,t,v='',x='')=>`<button type="button" id="b-${a}-${v}" data-a="${a}" data-v="${v}" ${x}>${t}</button>`,ck=(id,l,v)=>`<label class="ck" for="${id}"><input id="${id}" type="checkbox" ${v?'checked':''}>${l}</label>`;
const byTxt=b=>Object.entries(b).map(([k,n])=>`${n0(n)} ${{poche:'livres de poche',gf:'grands formats',bd:'BD'}[k]}`).join(' + ');
const segm=()=>`<div class="seg" role="group" aria-label="Livres affichés">${btn('montre','Nos livres','stock',`aria-pressed="${reel()}"`)}${btn('montre','Capacité maximale','cap',`aria-pressed="${!reel()}"`)}</div>`;
/* Vue de face de la bibliothèque : une case se remplit d'un clic */
function grille(o){const K=RG.par[o.id]?.cases||[];if(!S.sec.length)return`<h2>Rayons</h2><p class="mut">Crée des rayons par genre, éditeur ou format : ils se placeront ici.</p><div class="row">${btn('tab','Créer des rayons','ray')}</div>`;if(!rayon(U.pin))U.pin=S.sec[0].id;
 return`<h2>Rayons</h2><label for="pin">Choisis un rayon, puis clique les cases<select id="pin">${S.sec.map(s=>`<option value="${s.id}"${s.id==U.pin?' selected':''}>${esc(s.n)}</option>`).join('')}</select></label><div class="gr" style="grid-template-columns:repeat(${o.b},minmax(0,1fr))">${[...K].sort((a,b)=>b.i-a.i||a.b-b.b).map(k=>{const s=rayon(k.s),n=k.mis.reduce((a,m)=>a+m.n,0),t=k.sg.length?k.mis.reduce((a,m)=>a+m.n*m.b.e,0)/calcLong(k):0,p=s?`${pl(n,'livre')}, ${n0(t*100)} %`:'libre';return btn('caseR',s?`<b>${esc(s.n)}</b>${p}`:p,k.i+'-'+k.b,`style="--c:${s?s.c:'#f2e6d2'};--t:${s&&!clair(s.c)?'#fff':'#10242c'}" aria-label="Niveau ${k.i+1}, travée ${k.b+1} : ${s?esc(s.n)+', '+p:'case libre'}"`)}).join('')}</div>`}
const calcLong=k=>k.sg.reduce((a,g)=>a+g.x1-g.x,0)+k.mis.reduce((a,m)=>a+m.n*m.b.e,0)||1;
function shelfPan(o){const c=calc(o),lost=calc(o,1).N-c.N,n=o.lv.length,R=RG.par[o.id]||{N:0,kg:0};return`${segm()}<h2 style="margin-top:0">${reel()?`${pl(R.N,'livre rangé')}, ${n0(R.kg)} kg`:`${n0(c.N)} livres, ${n0(c.kg)} kg de livres`}</h2>${grille(o)}<h2>Capacité par format</h2><div class="g2">${Object.entries(MODES).map(([m,t])=>{const q=calc(fit({...o,m}));return btn('mode',`<b>${t}</b><small>${n0(q.N)} livres, ${n0(q.kg)} kg</small>`,m,`class="card" aria-pressed="${o.m==m}"`)}).join('')}</div>
${lost?`<p class="mut">Le passage de roue prend la place de ${n0(lost)} livres.</p>`:''}<div class="g3" style="margin-top:8px">${fld('o-b','Travées',o.b,'')}${fld('o-e','Planche',o.e)}<div></div></div>${ck('o-dbl','Double rangée si la profondeur le permet',o.dbl)}${ck('o-bar','Barres de retenue pour la route',o.bar)}
<h2>${n} niveaux</h2>${c.lev.map((l,i)=>`<div class="lv"><select id="lv-${i}" aria-label="Format du niveau ${i+1}" style="width:100%">${Object.entries(S.f).map(([k,f])=>`<option value="${k}"${k==l.k?' selected':''}>${f.n}${l.k==k&&l.rows>1?', 2 rangées':''}</option>`).join('')}</select><span>${nf(l.h)} cm</span><span>${n0(l.cnt)} liv.</span></div>`).reverse().join('')}<div class="row">${btn('lvl','Ajouter un niveau',1)}${btn('lvl','Retirer celui du haut',-1,n?'':'disabled')}</div>
<details><summary>Liste de découpe</summary><ul><li>${o.b+1} montants de ${nf(o.h)} × ${nf(o.d)} cm</li><li>${(n+1)*o.b} tablettes de ${nf(c.len)} × ${nf(o.d)} cm</li><li>1 fond de ${nf(o.w)} × ${nf(o.h)} cm en 5 mm</li></ul><p class="mut">Panneaux de ${nf(o.e*10)} mm. Environ ${n0(c.wood)} kg de bois.</p></details>`}
function formRayon(){const e=U.edit,O=U.opt=options(e);return`<h2 style="margin-top:4px">${e.id?'Modifier le rayon':'Nouveau rayon'}</h2><div class="g2" style="grid-template-columns:minmax(0,1fr) 84px"><label for="r-n">Nom<input id="r-n" maxlength="40" value="${esc(e.n)}" placeholder="${esc(nomAuto(e))}"></label><label for="r-c">Couleur<input id="r-c" type="color" value="${e.c}"></label></div><p>Coche les livres à y mettre. Sans coche, il prend tout ce qui reste.</p>
${Object.entries(CRIT).map(([k,t])=>O[k].length?`<fieldset><legend>${t}</legend><div class="choix">${O[k].map(([v,n],i)=>`<label class="ck" for="rc-${k}-${i}"><input type="checkbox" id="rc-${k}-${i}"${e[k].includes(v)?' checked':''}>${esc(nomVal(k,v))} <small>${n0(n)}</small></label>`).join('')}</div></fieldset>`:'').join('')||'<p class="mut">Le stock est vide pour le moment.</p>'}<p><b id="r-nb">${compter(e)}</b></p><div class="row">${btn('rayOk',e.id?'Enregistrer':'Créer et ranger','','class="pri"')}${btn('rayNo','Annuler')}</div>${e.id?`<div class="row">${btn('raySup','Supprimer ce rayon',e.id)}</div>`:''}`}
const PAN={
 add:()=>{const z=U.zone,p=z=='pg'||z=='pd';return`<h2 style="margin-top:4px">Où ?</h2><div class="g2" role="group" aria-label="Emplacement du nouvel objet">${Object.entries({van:'Dans le van',ext:"À l'extérieur",pg:'Porte arrière gauche',pd:'Porte arrière droite'}).map(([k,t])=>btn('ou',t,k,`aria-pressed="${z==k}"`)).join('')}</div><h2>Quoi ?</h2>${z=='ext'?"<p>Les bibliothèques dehors se remplissent avec le stock « À l'extérieur ».</p>":p?"<p>L'étagère est fixée à la porte et tourne avec elle.</p>":''}<div class="g2">${Object.entries(T).filter(([k])=>!p||k=='biblio').map(([k,t])=>btn('add',`<b>${p?'Étagère de porte':t.n}</b><small>${p?'60 × 14 × 120':t.s.join(' × ')} cm</small>`,k,'class="card"')).join('')}</div><p class="mut">Longueur × profondeur × hauteur. Tout se modifie ensuite.</p>`},
 obj:()=>{const o=it(sel);if(!o)return`<p class="mut">${S.items.length?'Clique un objet dans la vue 3D ou dans cette liste. Glisse-le ensuite pour le déplacer.':'Le van est vide. Ajoute un premier meuble.'}</p>${Object.entries(ZONES).map(([z,t])=>{const L=S.items.filter(q=>zone(q)==z);return L.length?`<h2>${t}</h2><div style="display:grid;gap:6px">${L.map(q=>btn('sel',`<b>${esc(q.n)}</b><small>${nf(q.w)} × ${nf(q.d)} × ${nf(q.h)} cm, ${n0(kgOf(q))} kg</small>`,q.id,'class="card"')).join('')}</div>`:''}).join('')}`;
  const p=bb(o),D=cote(o),ext=o.zo=='ext',sup=o.y<.5?'':S.items.find(q=>q!==o&&zone(q)==zone(o)&&Math.abs(q.y+q.h-o.y)<1&&ov(p,bb(q),'x')&&ov(p,bb(q),'z'))?.id,on=D?[]:S.items.filter(q=>q!==o&&zone(q)==zone(o)&&q.t!='tapis'&&q.y+q.h+o.h<=(ext?260:S.v.H+.1));
  return`<label for="o-n">Nom<input id="o-n" maxlength="60" value="${esc(o.n)}"></label><label for="o-zo" style="margin-top:8px">Emplacement<select id="o-zo">${Object.entries(ZONES).filter(([z])=>o.t=='biblio'||z=='van'||z=='ext').map(([z,t])=>`<option value="${z}"${z==zone(o)?' selected':''}>${t}</option>`).join('')}</select></label><div class="row">${D?'':btn('rot','Pivoter')}${btn('dup',D?"Copier sur l'autre porte":'Dupliquer')}${btn('del','Supprimer')}</div>${o.t=='biblio'?shelfPan(o):''}<h2>Dimensions</h2><div class="g3">${fld('o-w','Longueur',o.w)}${fld('o-d','Profondeur',o.d)}${fld('o-h','Hauteur',o.h)}</div><h2>Position</h2><div class="g3">${D?fld('o-x','De la charnière',o.x-o.w/2)+fld('o-y','Du bas de la porte',o.y):fld('o-x',"De l'arrière",p.x0)+fld('o-z','De la gauche',p.z0+S.v.W/2)+fld('o-y','Du sol',o.y)}</div>${ext?'<p class="mut">Mesures prises depuis le coin arrière gauche du van. Un nombre négatif est derrière ou à gauche du van.</p>':`<p class="mut">Reste ${nf(S.v.H-o.y-o.h)} cm jusqu'en haut.</p>`}
<div class="g2">${on.length?`<label for="on-x">Posé sur<select id="on-x"><option value="0">Le sol</option>${sup===undefined?'<option selected disabled>En hauteur</option>':''}${on.map(q=>`<option value="${q.id}"${q.id===sup?' selected':''}>${esc(q.n)}</option>`).join('')}</select></label>`:''}${o.t!='biblio'?fld('o-kg','Poids',o.kg,'kg'):''}<label for="o-c">Couleur<input id="o-c" type="color" value="${o.c}"></label></div><div class="row">${btn('none','Voir tous les objets')}</div>`},
 ray:()=>{if(U.edit)return formRayon();const n=RG.van.q+RG.ext.q,trop=S.sec.some(s=>RG.sec[s.id].reste.some(r=>r.p!='plus de place'));
  if(!TV.etat.pret)return`<p>${esc(TV.etat.erreur||'Chargement du stock…')}</p>`;
  const z=(t,r)=>r.q?`<p>${t} : <b>${n0(r.ok)} rangés sur ${n0(r.q)}</b>${r.sans?`, dont ${n0(r.sans)} sans rayon`:''}.</p>`:'';
  return`${segm()}${n?z('Dans le van',RG.van)+z("À l'extérieur",RG.ext):'<p>Le stock est vide. <a href="livres.html">Ajoute des livres</a>, ils apparaîtront sur les étagères.</p>'}
${S.sec.length||!n?'':`<h2>Créer un rayon par</h2><div class="g3">${btn('rayPar','Genre','g')}${btn('rayPar','Éditeur','ed')}${btn('rayPar','Format','f')}</div>`}<div class="row">${btn('rayNew','Nouveau rayon','','class="pri"')}${S.sec.length?btn('rayTout','Tout ranger'):''}</div>${trop?`<div class="row">${btn('adapter','Adapter les niveaux à nos livres')}</div>`:''}
${S.sec.map((s,i)=>{const R=RG.sec[s.id],m=R.q-R.ok;return`<div class="ray" style="--c:${s.c}"><b>${esc(s.n)}</b><p class="mut">${esc(resume(s))}</p><p>${R.q?`${pl(R.q,'livre')}, ${nf(R.cm/100)} m. `:'Aucun livre pour le moment. '}${R.q?m?`<span class="alerte">${pl(m,'livre')} sans place</span>`:'<span class="bien">Tout est rangé</span>':''}</p>${m?`<details><summary>Voir ce qui ne rentre pas</summary><ul>${R.reste.slice(0,60).map(r=>`<li>${esc(r.t)}${r.n>1?` (${r.n} ex.)`:''} : ${r.p}${r.ext?', dehors':''}</li>`).join('')}</ul></details>`:''}<div class="row">${btn('rayEdit','Modifier',s.id)}${btn('rayAuto','Replacer',s.id)}${i?btn('rayHaut','Monter',s.id,`aria-label="Monter ${esc(s.n)}"`):''}</div></div>`}).join('')}${S.sec.length>1?'<p class="mut">Un livre va dans le premier rayon qui lui correspond, de haut en bas.</p>':''}`},
 van:()=>{const v=S.v;return`<h2 style="margin-top:4px">Ce van</h2><label for="p-name">Nom<input id="p-name" maxlength="40" value="${esc(V[cur].nom)}"></label><div class="g2" style="align-items:end;margin-top:8px"><label for="p-vers">Copier dans<select id="p-vers">${Object.values(V).filter(q=>q.id!=cur).sort((a,b)=>!!a.plan-!!b.plan||a.id-b.id).map(q=>`<option value="${q.id}">${q.id}. ${q.plan?esc(q.nom)+' (remplacer)':'Emplacement vide'}</option>`).join('')}</select></label>${btn('copier','Copier')}</div><div class="row">${btn('vans','Voir les 10 vans')}${btn('vider','Vider ce van')}</div><div class="row">${btn('histo','Versions précédentes')}</div><div id="histo"></div>
${anciens.length?`<div class="g2" style="align-items:end"><label for="p-vieux">Ancien plan de ce navigateur<select id="p-vieux">${anciens.map((p,i)=>`<option value="${i}">${esc(p.name||'Plan')}</option>`).join('')}</select></label>${btn('importer','Importer ici')}</div>`:''}
<h2>Tes cotes</h2><div class="g3">${fld('v-L','Longueur',v.L)}${fld('v-W','Largeur',v.W)}${fld('v-H','Hauteur',v.H)}</div><h2>À mesurer sur ton van</h2><p class="mut">Ces valeurs sont des estimations. Remplace-les, tout se recalcule.</p><div class="g3">${fld('v-al','Passage de roue, long.',v.al)}${fld('v-aw','Passage de roue, larg.',v.aw)}${fld('v-ah','Passage de roue, haut.',v.ah)}${fld('v-ax',"Centre de roue depuis l'arrière",v.ax)}${fld('v-T','Largeur en haut des parois',v.T)}${fld('v-pay','Charge utile restante',v.pay,'kg')}${fld('v-dx',"Porte latérale depuis l'arrière",v.dx)}${fld('v-dw','Porte latérale, larg.',v.dw)}${fld('v-dh','Porte latérale, haut.',v.dh)}${fld('v-oa','Ouverture des portes arrière',v.oa,'°')}${fld('v-pp','Charge max par porte arrière',v.pp,'kg')}</div><p class="mut">Charge utile : F.2 moins G.1 sur la carte grise, moins les personnes à bord. La charge par porte dépend des charnières : à faire confirmer par un carrossier.</p>
<h2>Formats de livres</h2>${['poche','gf','bd'].map(k=>{const f=F(k);return`<b>${f.n}</b><div class="g2" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:10px">${fld(`f-${k}-h`,'Haut.',f.h)}${fld(`f-${k}-w`,'Prof.',f.w)}${fld(`f-${k}-e`,'Épais.',f.e)}${fld(`f-${k}-kg`,'Poids',f.kg,'kg')}</div>`}).join('')}`},
 bil:()=>{const b=bilan(),v=S.v,m=(l,a,w,bad)=>`<div class="two"><span>${l}</span><b>${a}</b></div><div class="m${bad?' bad':''}"><i style="width:${Math.min(100,w*100)}%"></i></div>`;return`${segm()}${m('Chargement',`${n0(b.kg)} / ${n0(v.pay)} kg`,v.pay?b.kg/v.pay:1,b.kg>v.pay)}${m('Côté gauche',`${n0(b.L*100)} %`,b.L,b.kg>150&&(b.L>.65||b.L<.35))}${m('Essieu arrière',`${n0(b.rear*100)} %`,b.rear)}${Object.entries(b.po).map(([z,k])=>m(`Porte arrière ${z=='pg'?'gauche':'droite'}`,`${n0(k)} / ${n0(v.pp)} kg`,v.pp?k/v.pp:1,k>v.pp)).join('')}${b.ext>.5?`<div class="two"><span>À l'extérieur</span><b>${n0(b.ext)} kg</b></div><p class="mut">Pas compté dans le chargement. À ajouter si tu transportes ces meubles dans le van.</p>`:''}<p class="mut">Répartition estimée du chargement, véhicule vide non compris.</p><h2>${b.al.length?'À vérifier':'Rien à signaler'}</h2><ul class="al">${b.al.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`}};
function panel(){if(!S)return;const id=document.activeElement?.id,n=bilan().al.length,B=S.items.filter(o=>o.t=='biblio'),C=e=>B.filter(o=>(o.zo=='ext')==e).map(o=>calc(o)),D=C(false),N=D.reduce((a,c)=>a+c.N,0),E=C(true).reduce((a,c)=>a+c.N,0),by={};for(const c of D)for(const k in c.by)by[k]=(by[k]||0)+c.by[k];
 $('#hero').innerHTML=reel()?`<span class="big">${n0(RG.van.ok)}</span> <span>livres rangés dans le van</span><div class="mut">sur ${n0(RG.van.q)} en stock, pour ${n0(N)} places environ${RG.ext.q?`. Dehors : ${n0(RG.ext.ok)} sur ${n0(RG.ext.q)}`:''}</div>`:`<span class="big">${n0(N)}</span> <span>livres au maximum</span><div class="mut">${byTxt(by)||'Ajoute une bibliothèque'}${E?`. Dehors : ${n0(E)}`:''}</div>`;
 $('#tabs').innerHTML=Object.entries({add:'Ajouter',obj:'Objets',ray:'Rayons',van:'Van',bil:`Bilan${n?` (${n})`:''}`}).map(([k,t])=>btn('tab',t,k,`role="tab" aria-selected="${tab==k}"`)).join('');
 $('#pan').innerHTML=PAN[tab]();$('#undo').disabled=hi<1;$('#redo').disabled=hi>=hist.length-1;$('#choix').textContent=V[cur].nom;document.title=V[cur].nom+', TATA VROOMETTE';if(id)document.getElementById(id)?.focus({preventScroll:true})}
function bar(){$('#bar').innerHTML=Object.keys(VIEWS).map(k=>btn('view',k,k,`aria-pressed="${view==k}"`)).join('')+'<hr>'+[['door','Porte latérale'],['rear','Portes arrière'],['body','Carrosserie'],['dim','Cotes'],...(S.items.some(o=>o.zo=='ext')?[['ext','Extérieur']]:[])].map(([k,t])=>btn('tog',t,k,`aria-pressed="${!!U[k]}"`)).join('')}

/* ---------- Les 10 vans, partagés entre tous ---------- */
const COPIE='tv-vans',anciens=(()=>{try{return Object.values(JSON.parse(garde('van208d')).P).filter(p=>p?.s&&p.t)}catch(e){return[]}})();let busy=false,tm;
const local=()=>retiens(COPIE,JSON.stringify({cur,V:Object.values(V).map(v=>({...v,e:0}))})),setStat=(t,b)=>{$('#st').innerHTML=esc(t)+(b?` <button type="button" data-a="entrer">${b}</button>`:'')};
const quand=d=>new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function statut(){const v=V[cur];if(v.d)setStat('Enregistrement…');else if(v.e)setStat('Essai libre, non enregistré.','Se connecter');else if(!TV.equipe)setStat('En lecture.','Se connecter pour modifier');else setStat(v.plan?'Enregistré pour tout le monde.':'Emplacement vide : commence ici.')}
function refresh(){ranger();buildVan();buildObj();drawSel();if(!free)go(view,1);else bar();setTimeout(panel)}
function commit(){hist=hist.slice(0,hi+1);hist.push(JSON.stringify(S));if(hist.length>80)hist.shift();hi=hist.length-1;save();refresh()}
function load(){S=clean(V[cur].plan);S.items.forEach(o=>clamp(fit(o)));hist=[JSON.stringify(S)];hi=0;U.edit=null;if(!it(sel))sel=S.items[0]?.id??null;if(S.items.some(cote)!=!!U.rear){U.rear=+S.items.some(cote);ouv=U.rear}if(!U.mode)U.mode=S.sec.length&&TV.stock.size?'stock':'cap';refresh();statut()}
function save(){const v=V[cur];v.plan=S;if(TV.equipe){v.d=1;local();clearTimeout(tm);tm=setTimeout(push,700)}else v.e=1;statut()}
const egal=(a,b)=>a.nom===b.nom&&JSON.stringify(a.plan&&clean(a.plan))===JSON.stringify(b.plan&&clean(b.plan));
async function push(){clearTimeout(tm);if(busy||!TV.equipe)return;const v=Object.values(V).find(v=>v.d);if(!v)return;const img=JSON.stringify([v.nom,v.plan]);busy=true;const{data,error}=await sb.from('vans').update({nom:v.nom,plan:JSON.parse(img)[1]}).eq('id',v.id).eq('version',v.version).select('version,modifie_le');busy=false;
 if(error){setStat('Pas encore enregistré : '+motif(error));tm=setTimeout(push,6000);return}if(!data.length)return conflit(v.id);
 Object.assign(v,data[0]);if(JSON.stringify([v.nom,v.plan])===img)v.d=0;local();statut();if(Object.values(V).some(v=>v.d))tm=setTimeout(push,50)}
/* Un autre a enregistré entre-temps : on choisit, rien n'est perdu (l'historique garde les deux) */
async function conflit(id,r){r||=(await sb.from('vans').select('*').eq('id',id).maybeSingle()).data;const v=V[id],d=$('#dconflit');if(!r||d.open)return;if(egal(r,v)){Object.assign(v,r,{d:0,e:0});return statut()}
 d.innerHTML=`<h2 id="dc-t">« ${esc(r.nom)} » a changé</h2><p>${v.d?'Un autre appareil a enregistré ce van pendant ton travail.':'Tes essais ne sont pas dans la version partagée.'} Quelle version garder ?</p><p class="mut">L'autre version reste dans « Versions précédentes ».</p><div class="actions"><button type="button" class="pri" id="dc-m">Garder la mienne</button><button type="button" id="dc-s">Prendre la version partagée</button></div>`;d.oncancel=e=>e.preventDefault();d.showModal();
 $('#dc-s').onclick=()=>{d.close();V[id]=r;local();if(id==cur)load()};$('#dc-m').onclick=async()=>{const{data,error}=await sb.rpc('remplacer_van',{p_van:id,p_nom:v.nom,p_plan:v.plan});if(error)return TV.dire(motif(error));d.close();Object.assign(v,{version:data,d:0,e:0,modifie_le:new Date().toISOString()});local();statut()}}
async function remplacer(id,nom,plan,texte){await push();const{data,error}=await sb.rpc('remplacer_van',{p_van:id,p_nom:nom,p_plan:plan});if(error)return say(motif(error));V[id]={id,nom,plan:plan&&fige(plan),version:data,modifie_le:new Date().toISOString(),d:0,e:0};local();if(id==cur)load();else panel();say(texte)}
async function recevoir(id){if(!id)return toutVoir();if(busy||drag)return setTimeout(recevoir,400,id);const{data:r}=await sb.from('vans').select('*').eq('id',id).maybeSingle();if(r)accueillir(r)}
function accueillir(r){const v=V[r.id];if(v&&r.version<=v.version&&v.version)return;if(v?.d){if(TV.equipe)conflit(r.id,r);return}const essai=v?.e;V[r.id]=r;local();if(r.id==cur&&S){load();say(essai?"Van mis à jour par l'équipe. Tes essais sont remplacés.":"Van mis à jour par l'équipe.")}if($('#dvans').open)majVans()}
async function toutVoir(){const{data,error}=await sb.from('vans').select('*').order('id');if(error)return error;for(const r of data)accueillir(r);return null}
async function changer(i){if(i==cur||!V[i])return;await push();if(V[cur].e)toutRelire(cur);cur=i;sel=null;free=false;tab='obj';history.replaceState(null,'','#van='+i);local();load()}
async function toutRelire(id){const{data:r}=await sb.from('vans').select('*').eq('id',id).maybeSingle();if(r&&id!=cur)V[id]=r}
function majVans(){$('#dvans').innerHTML=`<div class="two"><h2 id="dv-t">Nos 10 vans</h2>${btn('fermeV','Fermer')}</div><p>Tout le monde voit les mêmes. Une modification enregistrée change le van chez tout le monde.</p><ol>${Object.values(V).map(v=>{const n=v.plan?.items?.length||0;return`<li><button type="button" data-a="slot" data-v="${v.id}"${v.id==cur?' aria-current="true"':''}${v.plan?'':' class="vide"'}><i>${v.id}</i><b>${esc(v.nom)}</b><small>${v.plan?`${pl(n,'objet')}, modifié le ${quand(v.modifie_le)}`:'Vide'}</small></button></li>`}).join('')}</ol>`}
async function historique(){tab='van';panel();const{data,error}=await sb.from('vans_historique').select('id,nom,cree_le').eq('van_id',cur).order('id',{ascending:false}).limit(60);const z=$('#histo');if(z)z.innerHTML=error?`<p class="alerte">${esc(motif(error))}</p>`:data.length?`<ul class="al">${data.map(h=>`<li class="two" style="align-items:center"><span>${quand(h.cree_le)}<br><small>${esc(h.nom)}</small></span>${btn('restaurer','Restaurer',h.id)}</li>`).join('')}</ul>`:'<p class="mut">Pas encore de version précédente.</p>'}

/* ---------- Démarrage ---------- */
const theme=()=>{ink.color.set(getComputedStyle(document.body).color);inv()};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
addEventListener('visibilitychange',()=>{if(document.hidden)push()});addEventListener('beforeunload',e=>{if(TV.equipe&&Object.values(V).some(v=>v.d)){push();e.preventDefault()}});
TV.on('vans',recevoir);TV.on('session',ok=>{if(!S)return;if(ok&&V[cur].e){V[cur].e=1;conflit(cur)}else if(ok)push();statut();panel()});
TV.on('livres',function f(){if(!S)return;if(drag)return setTimeout(f,400);if(!garde('tv-mode')&&S.sec.length&&TV.stock.size)U.mode='stock';ranger();if(reel()){buildObj();drawSel()}if(!U.edit)panel()});
(async()=>{try{const j=JSON.parse(garde(COPIE));for(const v of j.V)V[v.id]=v;cur=j.cur||1}catch(e){}
 const h=location.hash,m=h.match(/van=(\d+)/);if(m&&+m[1]>=1&&+m[1]<=10)cur=+m[1];let cr=null;try{if(h.startsWith('#rayon='))cr=JSON.parse(decodeURIComponent(h.slice(7)))}catch(e){}
 await Promise.race([document.fonts.load('700 27px "Barlow Condensed"'),new Promise(r=>setTimeout(r,1500))]);
 const vite=!!V[cur];if(vite){load();$('#msg').textContent=''}const err=await toutVoir();for(let i=1;i<=10;i++)V[i]||={id:i,nom:'Van '+i,plan:null,version:0};if(!vite)load();$('#msg').textContent='';if(err)setStat('Base injoignable : dernière copie de cet appareil.');
 theme();new ResizeObserver(size).observe(stage);size();bar();if(cr){history.replaceState(null,'','#van='+cur);tab='ray';U.edit=brouillon(cr);panel()}
 await TV.charger();if(cr)panel();push()})();
window.__van={get S(){return S},get V(){return V},get RG(){return RG},U,calc,fit,it,bb,bilan,act,cam,put,attribuer,go,voirPorte,commit,get libre(){return free}};
}}}
