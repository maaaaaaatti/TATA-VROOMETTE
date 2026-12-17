/* TATA VROOMETTE : plan d'un van et rangement des livres, sans la 3D.
   Utilisé par les deux pages : T = catalogue des meubles, E.S = plan ouvert. */
const TV_RANGEMENT=(T,E)=>{
'use strict';
let RG={libre:{van:0,ext:0,encore:0,by:{}},par:{},sec:{},van:{reste:[]},ext:{reste:[]}};
const MODES={poche:'Tout poche',gf:'Tout grand format',bd:'Tout BD',mixte:'Mixte'};
/* ---------- Zones : dans le van, dehors, ou accroché à une porte arrière ---------- */
const SOL=-68,ZONES={van:'Dans le van',ext:'Dehors',pg:'Sur la porte arrière, côté conducteur',pd:'Sur la porte arrière, côté passager'};
const cote=o=>o.zo=='pg'?-1:o.zo=='pd'?1:0,basey=o=>o.zo=='ext'?SOL:0,zone=o=>o.zo||'van',entre=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- État ---------- */
const PAL=TV.theme('sections').length?TV.theme('sections'):['#1f6f8b','#c8412f','#e9b13b','#2f7d6b','#7a4fa0','#dd7c4b','#3f5fae','#b03a6b','#567518','#8a5a2b','#0b7a7a','#e08ab8'],FORM={poche:'Poche',gf:'Grand format',bd:'BD / album'},ETA={neuf:'Neuf',occ:'Occasion'},CLASSER='À classer';
const start=()=>({v:{L:330,W:185,T:185,H:183,dx:215,dw:100,dh:155,ax:105,al:85,aw:25,ah:28,pay:1000,wb:335,oa:120,pp:40},
 f:{poche:{n:'Poche',h:18,w:11,e:2,kg:.2},gf:{n:'Grand format',h:24,w:15.5,e:2.5,kg:.45},bd:{n:'BD / album',h:30,w:23,e:1.2,kg:.55},vide:{n:'Vide (bacs)',h:25,w:0,e:0,kg:0}},sec:[],
 items:[{id:1,t:'biblio',zo:'van',n:'Bibliothèque gauche',x:165,z:-80,y:0,w:330,d:25,h:153,r:0,c:'#dcb988',kg:0,m:'poche',b:4,e:1.8,dbl:1,bar:1,lv:[],cs:[]}]});
const hexa=c=>/^#[0-9a-f]{6}$/i.test(c),textes=a=>(Array.isArray(a)?a:[]).map(x=>String(x).slice(0,160)).slice(0,300),uniques=(L,f)=>{const ids=new Set;return L.map((o,i)=>{const q=f(o,i);while(ids.has(q.id))q.id++;ids.add(q.id);return q})};
const clean=s=>{const z=start(),N=(a,b)=>Number.isFinite(+a)&&a!==null?+a:b;for(const k in z.v)z.v[k]=N(s?.v?.[k],z.v[k]);for(const k in z.f)for(const j of['h','w','e','kg'])z.f[k][j]=N(s?.f?.[k]?.[j],z.f[k][j]);
 if(Array.isArray(s?.sec))z.sec=uniques(s.sec.filter(q=>q).slice(0,80),(q,i)=>({id:Math.max(1,N(q.id,i+1)|0),n:String(q.n||'Rayon').slice(0,40),c:hexa(q.c)?q.c:PAL[i%PAL.length],g:textes(q.g),st:textes(q.st),ed:textes(q.ed),f:textes(q.f).filter(k=>k in FORM),et:textes(q.et).filter(k=>k in ETA),li:(Array.isArray(q.li)?q.li:[]).filter(i=>/^[\w-]{36}$/.test(i)).slice(0,5000),pr:+!!q.pr,fa:Object.fromEntries(Object.entries(q.fa&&typeof q.fa=='object'?q.fa:{}).filter(([k,v])=>/^\d+-\d+-\d+$/.test(k)&&Array.isArray(v)).slice(0,400).map(([k,v])=>[k,v.filter(i=>/^[\w-]{36}$/.test(i)).slice(0,60)]))}));
 if(Array.isArray(s?.items))z.items=uniques(s.items.filter(o=>o&&Object.hasOwn(T,o.t)).slice(0,400),(o,i)=>{const t=T[o.t],q={id:Math.max(1,N(o.id,i+1)|0),t:o.t,zo:Object.hasOwn(ZONES,o.zo)&&(o.t=='biblio'||o.zo=='ext')?o.zo:'van',n:String(o.n||t.n).slice(0,60),c:hexa(o.c)?o.c:t.c,x:N(o.x,60),z:N(o.z,0),y:N(o.y,0),w:N(o.w,t.s[0]),d:N(o.d,t.s[1]),h:N(o.h,t.s[2]),r:(N(o.r,0)%4+4)%4|0,kg:N(o.kg,t.kg||0)};
  if(o.t=='biblio')Object.assign(q,{m:MODES[o.m]||o.m=='perso'?o.m:'poche',b:entre(N(o.b,3)|0,1,20),e:N(o.e,1.8),dbl:+!!N(o.dbl,1),bar:+!!N(o.bar,1),lv:(Array.isArray(o.lv)?o.lv:[]).filter(k=>Object.hasOwn(z.f,k)).slice(0,20),cs:(Array.isArray(o.cs)?o.cs:[]).slice(0,20).map(l=>(Array.isArray(l)?l:[]).slice(0,20).map(n=>N(n,0)|0))});if(o.t=='present')q.av=(Array.isArray(o.av)?o.av:[]).slice(0,80).map(x=>/^[\w-]{36}$/.test(x)?x:null);return q});return z};
const it=id=>E.S.items.find(o=>o.id===id),F=k=>E.S.f[k],rayon=id=>E.S.sec.find(s=>s.id===id);

/* ---------- Géométrie ---------- */
const hw=y=>(E.S.v.W-(E.S.v.W-E.S.v.T)*y/E.S.v.H)/2;
/* Encombrement réel ; une étagère de porte compte porte fermée */
const bb=o=>{const s=cote(o),y=o.y+basey(o);if(s){const z=s*(hw(0)-o.x);return{x0:0,x1:o.d,z0:z-o.w/2,z1:z+o.w/2,y0:y,y1:y+o.h,a:o.d,b:o.w}}const a=o.r%2?o.d:o.w,b=o.r%2?o.w:o.d;return{x0:o.x-a/2,x1:o.x+a/2,z0:o.z-b/2,z1:o.z+b/2,y0:y,y1:y+o.h,a,b}};
const ov=(p,q,k)=>p[k+0]<q[k+1]-.3&&p[k+1]>q[k+0]+.3,hits=(p,q)=>ov(p,q,'x')&&ov(p,q,'y')&&ov(p,q,'z');
const arches=()=>{const v=E.S.v;return v.aw&&v.ah&&v.al?[-1,1].map(s=>({t:'arch',n:'passage de roue',x:v.ax,z:s*(v.W-v.aw)/2,y:0,w:v.al,d:v.aw,h:v.ah,r:0})):[]};
const clamp=o=>{const v=E.S.v;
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
 const R={len,N:0,kg:0,runs:[],faces:[],by:{},lev:[],ys:[0],cases:[]};let y=o.e;
 o.lv.forEach((k,i)=>{const f=F(k),h=f.h+1+ex,rows=rangs(o,f),ins=Math.min(1,o.d-.5-rows*f.w),K=Array.from({length:o.b},(_,b)=>({o,i,b,k,x:-o.w/2+o.e+b*(len+o.e),y,h,rows,sg:[],cap:0,mis:[],s:o.cs?.[i]?.[b]||0,f0:[[-o.w/2+o.e+b*(len+o.e),-o.w/2+o.e+b*(len+o.e)+len]],fp:o.d-.5,fac:[]}));let cnt=0;
  // De face : toute la profondeur sert à empiler ; un passage de roue coupe la case ou raccourcit la pile
  for(const q of K){for(const a of A)if(a.h>y&&a.x1>q.x&&a.x0<q.x+len){if(a.z1>o.d/2-6)q.f0=q.f0.flatMap(([i,j])=>a.x1<=i||a.x0>=j?[[i,j]]:[[i,Math.min(j,a.x0)],[Math.max(i,a.x1),j]]);else q.fp=Math.min(q.fp,o.d/2-a.z1)}q.f0=q.f0.filter(([i,j])=>j-i>8).map(([x,x1])=>({x,x1}));q.fs=q.f0.map(g=>({...g}));q.face=!!rayon(q.s)?.pr}
  for(let r=0;r<rows;r++){const z1=o.d/2-ins-r*f.w,z0=z1-f.w;for(const q of K){let sg=[[q.x,q.x+len]];
   for(const a of A)if(a.h>y&&a.z0<z1-.2&&a.z1>z0+.2)sg=sg.flatMap(([i,j])=>a.x1<=i||a.x0>=j?[[i,j]]:[[i,Math.min(j,a.x0)],[Math.max(i,a.x1),j]]);
   for(const[i,j]of sg){if(j-i<1)continue;q.sg.push({x:i,x1:j,z:z1});const t=Math.floor((j-i)/f.e+1e-6);if(t>0&&!q.face){cnt+=t;q.cap+=t;R.runs.push({x:i,y,z:z1,f,q:t,s:q.s})}}}}
  for(const q of K)if(q.face){const t=trous(q);q.cap=t.length;R.N+=t.length;for(const v of t){R.kg+=F(v.f).kg;R.by[v.f]=(R.by[v.f]||0)+1;R.faces.push({...v,y,s:q.s})}}
  R.cases.push(...K);R.N+=cnt;R.kg+=cnt*f.kg;if(cnt)R.by[k]=(R.by[k]||0)+cnt;R.lev.push({k,h,cnt:K.reduce((a,q)=>a+q.cap,0),rows,y});y+=h+o.e;R.ys.push(y-o.e)});
 if(!n)R.ys.push(o.h-o.e);R.wood=((o.b+1)*o.e*o.h*o.d+(n+1)*o.b*len*o.e*o.d+o.w*o.h*.5)*.00055;return R}

/* ---------- Rayons : quels livres du stock vont dans quelles cases ---------- */
const RANG={bd:0,gf:1,poche:2},CRIT={g:'Genre',st:'Style',ed:"Maison d'édition",f:'Format',et:'État'};
const va=(s,b)=>(!s.g.length||s.g.includes(b.l.genre||CLASSER))&&(!s.ed.length||s.ed.includes(b.l.editeur))&&(!s.f.length||s.f.includes(b.l.format))&&(!s.et.length||s.et.includes(b.et))&&(!s.st.length||(b.l.styles||[]).some(x=>s.st.includes(x)));
/* Exemplaires en stock dans le van ou dehors, triés par format puis par auteur */
/* Rayon d'un livre : celui choisi à la main, sinon le premier dont les critères conviennent, sinon un rayon sans critère, qui prend le reste */
const precis=s=>s.g.length||s.st.length||s.ed.length||s.f.length||s.et.length,rayonPour=(b,L=E.S.sec)=>L.find(s=>s.li?.includes(b.l.id))||L.find(s=>precis(s)&&va(s,b))||L.find(s=>!precis(s));
/* Présentoir de face : étages et places par étage (même dessin que la 3D) */
const etals=o=>({k:Math.max(1,Math.floor(o.h/34)),m:Math.max(1,Math.floor(o.w/19))});
/* Le présentoir met en avant des livres pris n'importe où : on enlève un exemplaire des étagères du même endroit s'il y en a, sinon de l'autre */
function prises(){const R=[new Map,new Map],D=new Map;for(const s of TV.stock.values())if(s.quantite>0){if(!D.has(s.livre_id))D.set(s.livre_id,[0,0]);D.get(s.livre_id)[+(s.lieu!='van')]+=s.quantite}
 for(const o of E.S.items)if(o.t=='present'){const{k,m}=etals(o),z=+(o.zo=='ext');for(const id of(o.av||[]).slice(0,k*m)){const d=id&&D.get(id),t=d&&(d[z]?z:1-z);if(!d||!d[t])continue;d[t]--;R[t].set(id,(R[t].get(id)||0)+1)}}return R}
function lots(ext){const X=prises()[+ext],R=[];for(const s of TV.stock.values()){if(!(s.quantite>0)||(s.lieu!='van')!=ext)continue;const l=TV.livres.get(s.livre_id);if(!l||l.type=='produit')continue;const pris=Math.min(X.get(l.id)||0,s.quantite),q=s.quantite-pris;if(pris)X.set(l.id,X.get(l.id)-pris);if(!q)continue;const b={l,et:s.etat=='neuf'?'neuf':'occ',q,r:q,...TV.mesures(l)};b.s=rayonPour(b)?.id||0;R.push(b)}return R.sort((a,b)=>RANG[a.l.format]-RANG[b.l.format]||a.l.cle.localeCompare(b.l.cle))}
const libs=ext=>E.S.items.filter(o=>o.t=='biblio'&&(o.zo=='ext')==ext);
/* Pose dans une case les livres qui y tiennent vraiment ; renvoie le nombre posé */
function verser(c,q,ok){const prof=(c.o.d-.5)/c.rows+.2;let n=0;for(const g of c.sg)for(const b of q){if(!b.r||!ok(b)||b.h>c.h-.3||b.w>prof)continue;const m=Math.min(b.r,Math.floor((g.x1-g.x)/b.e+1e-6));if(m<1)break;c.mis.push({b,n:m,x:g.x,z:g.z});g.x+=m*b.e;b.r-=m;n+=m}return n}
/* ---------- Présentation : les livres de face, une couverture par titre, les autres exemplaires empilés derrière ---------- */
const JEU=1,cleCase=k=>`${k.o.id}-${k.i}-${k.b}`;
/* Emplacements vides : au format de la ligne, élargis pour remplir ce qui reste ; ils suivent donc la taille des livres posés */
function trous(k){const ok=f=>F(f).w&&F(f).h<=k.h-.3,f=ok(k.k)?k.k:['gf','poche'].find(ok)||'poche',R=[];for(const g of k.fs){const r=g.x1-g.x,n=Math.floor((r+JEU)/(F(f).w+JEU)+1e-6)||+(r>=F('poche').w);for(let i=0;i<n;i++){const w=(r-(n-1)*JEU)/n;R.push({x:g.x+i*(w+JEU),w,h:Math.min(k.h-1,F(f).h),f})}}return R}
/* Ces largeurs tiennent-elles ensemble, dans cet ordre ? */
const tient=(k,W)=>{const G=k.f0.map(g=>({...g}));return W.every(w=>{const g=G.find(g=>g.x1-g.x>=w-.01);if(g)g.x+=w+JEU;return g})};
function deFace(k,L,id){const B=L.filter(b=>b.l.id==id&&b.r),b0=B[0];if(!b0||b0.h>k.h-.3)return 0;const g=k.fs.find(g=>g.x1-g.x>=b0.w-.01);if(!g)return 0;let av=0,n=0;
 for(const b of B){const m=Math.min(b.r,Math.floor((k.fp-av)/b.e+1e-6));if(m<1)break;k.mis.push({b,n:m,x:g.x,z:k.o.d/2-.5,face:1,w:b0.w,av,num:k.fac.length+1});av+=m*b.e;b.r-=m;n+=m}
 if(!n)return 0;k.fac.push({l:b0.l,id,x:g.x,w:b0.w,h:b0.h,n});g.x+=b0.w+JEU;return n}
/* D'abord les livres placés à la main, à leur place ; puis les autres du rayon ; puis les piles trop hautes. libres : cases que le rayon peut prendre en plus */
function presenter(s,C,L,libres=[],prendre){const vus=new Set,A=[...C],autre=id=>{const f=L.find(b=>b.l.id==id).l.format,k=[...libres.filter(k=>k.k==f),...libres.filter(k=>k.k!=f)].find(k=>!A.includes(k)&&deFace(k,L,id));if(k){A.push(k);prendre(k)}return k};for(const k of A)for(const id of s.fa?.[cleCase(k)]||[])if(!vus.has(id)&&deFace(k,L,id))vus.add(id);
 for(const id of new Set(L.map(b=>b.l.id)))if(!vus.has(id)){if(A.some(k=>deFace(k,L,id)))vus.add(id);else if(autre(id))vus.add(id)}
 for(const id of vus)for(let n=0;n<20&&L.some(b=>b.l.id==id&&b.r);n++){const k=A.find(k=>deFace(k,L,id))||autre(id);if(!k)break;k.fac.at(-1).double=1}}
/* Combien de livres une case peut encore recevoir : au format demandé par le rayon s'il tient, sinon à celui de la ligne */
function possible(k,s){if(s?.pr){const t=trous(k);return{f:t[0]?.f||'poche',n:t.length}}const f=!s||!s.f.length||s.f.includes(k.k)?k.k:['bd','gf','poche'].find(f=>s.f.includes(f)&&F(f).h<=k.h-.3&&F(f).w<=(k.o.d-.5)/k.rows+.2)||k.k;return F(f).e?{f,n:k.sg.reduce((a,g)=>a+Math.max(0,Math.floor((g.x1-g.x)/F(f).e+1e-6)),0)}:{f:k.k,n:0}}
const vierge=()=>({van:0,ext:0,encore:0,by:{}}),compte=(c,k,n,ext)=>{c[ext?'ext':'van']+=n;if(n)c.by[k]=(c.by[k]||0)+n};
function ranger(){RG={libre:vierge(),par:{},sec:{},van:{q:0,ok:0,sans:0,kg:0,cm:0,tot:0,reste:[]},ext:{q:0,ok:0,sans:0,kg:0,cm:0,tot:0,reste:[]}};for(const s of E.S.sec)RG.sec[s.id]={q:0,ok:0,fac:0,cm:0,n:0,reste:[],cap:vierge()};
 for(const ext of[false,true]){const z=RG[ext?'ext':'van'],L=lots(ext),C=[];for(const o of libs(ext)){const c=calc(o);RG.par[o.id]={N:0,kg:0,cases:c.cases};C.push(...[...c.cases].sort((a,b)=>a.b-b.b||b.i-a.i))}
  for(const k of C){for(const g of k.face?k.f0:k.sg)z.tot+=g.x1-g.x;const p=possible(k,rayon(k.s));k.max=p.n;compte(k.s?RG.sec[k.s].cap:RG.libre,p.f,p.n,ext)}
  // Les livres sans rayon (0) vont dans les cases libres : en phase live, tout le stock se voit
  const manque=(b,c,s)=>({id:b.l.id,t:b.l.titre,n:b.r,ext,s,p:!C.length?(ext?'aucune bibliothèque dehors':'aucune bibliothèque dans le van'):!c.length?(s?'aucune case pour ce rayon':'aucune case libre'):!c.some(k=>b.h<=k.h-.3&&(k.face?tient(k,[b.w]):b.w<=(k.o.d-.5)/k.rows+.2))?'trop grand pour ces étagères':rayon(s)?.pr?'plus de place de face':'plus de place'});
  for(const b of L){z.q+=b.q;if(!b.s)z.sans+=b.q}
  for(const id of[...E.S.sec.map(s=>s.id),0]){const q=L.filter(b=>b.s==id),c=C.filter(k=>k.s==id),R=RG.sec[id];if(rayon(id)?.pr){presenter(rayon(id),c,q);R.fac+=c.reduce((a,k)=>a+k.fac.length,0)}else{for(const k of c)verser(k,q,b=>b.l.format==k.k);for(const k of c)verser(k,q,()=>1)}if(R)R.n+=c.length;
   for(const b of q){if(R){R.q+=b.q;R.ok+=b.q-b.r;R.cm+=b.q*b.e}if(b.r)(R||z).reste.push(manque(b,c,id))}}
  for(const k of C){k.vid=k.face?trous(k):[];k.encore=possible(k,rayon(k.s)).n;(k.s?RG.sec[k.s].cap:RG.libre).encore+=k.encore}
  for(const k of C)for(const m of k.mis){const P=RG.par[k.o.id];P.N+=m.n;P.kg+=m.n*m.b.kg;z.ok+=m.n;z.kg+=m.n*m.b.kg;z.cm+=m.face?m.av?0:m.w+JEU:m.n*m.b.e}}
 return RG}
/* Où est un livre : bibliothèque, ligne (depuis le bas), colonne et place (depuis la gauche), rangée */
function places(){const M=new Map;for(const o of E.S.items)for(const k of RG.par[o.id]?.cases||[]){const n={},Z=[...new Set(k.sg.map(g=>g.z))].sort((a,b)=>b-a);
  for(const m of[...k.mis].sort((a,b)=>b.z-a.z||a.x-b.x)){const de=m.face?m.num:(n[m.z]||0)+1;n[m.z]=m.face?de:de+m.n-1;const id=m.b.l.id;if(!M.has(id))M.set(id,[]);M.get(id).push({o,k,m,n:m.n,et:m.b.et,ligne:k.i+1,lignes:o.lv.length,col:k.b+1,cols:o.b,face:!!m.face,rangee:!m.face&&k.rows>1?(m.z==Z[0]?'devant':'derrière'):'',de,a:n[m.z],rayon:rayon(k.s)?.n||''})}}return M}
const absents=id=>[...Object.values(RG.sec).flatMap(x=>x.reste),...RG.van.reste,...RG.ext.reste].filter(x=>x.id==id);
/* Choisit des cases libres pour un rayon : d'abord les niveaux du bon format, travée par travée */
function attribuer(s,vider=1,serre=0){if(vider&&!s.pr)for(const o of E.S.items)if(o.cs)o.cs=o.cs.map(l=>l.map(n=>n==s.id?0:n));
 for(const ext of[false,true]){const L=lots(ext).filter(b=>b.s==s.id);if(!L.length)continue;const C=libs(ext).flatMap(o=>calc(o).cases.sort((a,b)=>a.b-b.b||b.i-a.i)).filter(k=>!k.s||k.s==s.id);
  if(s.pr){presenter(s,C.filter(k=>k.s),L,C.filter(k=>!k.s),k=>{k.s=s.id;k.o.cs[k.i][k.b]=s.id});continue}
  for(const f of['bd','gf','poche']){const ok=b=>b.l.format==f;const A=C.filter(k=>k.s),bon=k=>k.k==f,non=k=>k.k!=f,B=C.filter(k=>!k.s),t=serre?[...A.filter(bon),...A.filter(non),...B.filter(bon),...B.filter(non)]:[...C.filter(bon),...A.filter(non),...B.filter(non)];for(const k of t){if(!L.some(b=>b.r&&ok(b)))break;if(verser(k,L,ok)&&!k.s){k.s=s.id;k.o.cs[k.i][k.b]=s.id}}}}}
/* Replace tout, sauf les rayons en présentation, qui gardent leurs cases ; s'il manque des cases, un rayon mélange ses formats dans une même case */
function toutRanger(){const essai=serre=>{for(const o of E.S.items)if(o.cs)o.cs=o.cs.map(l=>l.map(n=>rayon(n)?.pr?n:0));for(const s of E.S.sec)attribuer(s,0,serre);ranger();return RG.van.ok+RG.ext.ok},a=essai(0);if(a<RG.van.q+RG.ext.q&&essai(1)<=a)essai(0);return RG}
/* Refait les niveaux (BD en bas, poches en haut) d'après la longueur réelle des livres */
function adapter(){for(const ext of[false,true]){const L=lots(ext),R={bd:0,gf:0,poche:0};for(const b of L)R[b.l.format]+=rayon(b.s)?.pr?(b.w+JEU)*2:b.q*b.e*1.1;if(!L.length)continue;
 for(const o of libs(ext)){const cap=k=>rangs(o,F(k))*(o.w-(o.b+1)*o.e),l=[];for(;;){const k=['bd','gf','poche'].filter(k=>R[k]>0&&cap(k)>0&&need(o,[...l,k])<=o.h+.01).sort((a,b)=>R[b]-R[a])[0];if(!k)break;l.push(k);R[k]-=cap(k)}
  if(!l.length)continue;while(l.length<20&&need(o,[...l,'poche'])<=o.h+.01)l.push('poche');o.lv=l.sort((a,b)=>RANG[a]-RANG[b]);o.m='perso';fit(o)}}}
return{SOL,ZONES,cote,basey,zone,entre,MODES,PAL,FORM,ETA,CLASSER,textes,clean,it,F,rayon,hw,bb,ov,hits,arches,clamp,need,fit,rangs,calc,RANG,CRIT,va,precis,rayonPour,lots,etals,libs,ranger,places,absents,tient,cleCase,attribuer,toutRanger,adapter};
};
