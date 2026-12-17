/* Une bibliothèque vue de face, à l'échelle : la même image sur la page Rayons et dans le van 3D.
   R = { RG, sec, k (pixels par cm, kv en hauteur), T (livres à montrer), bouton (cases à toucher ou simple dessin) } */
TV.etagere=(()=>{
'use strict';
const{esc,n0,encre}=TV;
const teinte=(id,c)=>{let h=0;for(const x of id)h=(h*31+x.charCodeAt(0))>>>0;return`color-mix(in srgb,${c} ${62+h%5*9}%,${h%3?'#fff':'#1c1c1a'})`};
return(o,{RG,sec,k:k0,kv=k0,T,bouton})=>{const K=RG.par[o.id]?.cases||[],B=bouton?'button type="button"':'div';let bulles='';
 const cases=[...K].sort((a,b)=>b.i-a.i||a.b-b.b).map(k=>{const s=sec.find(s=>s.id==k.s),n=k.mis.reduce((a,m)=>a+m.n,0),larg=(o.w-(o.b+1)*o.e)/o.b,devant=Math.max(...k.sg.map(g=>g.z)),F=T?k.mis.filter(m=>T.has(m.b.l.id)):[],c=s?s.c:'#c9a77a',x=(k.x+o.w/2)*k0;
  if(F.length){const N=new Set(F.map(m=>m.b.l.id)),cache=!F.some(m=>m.z==devant),m=F.find(m=>m.z==devant)||F[0],cx=Math.max(70,Math.min(o.w*k0-70,(m.x+o.w/2+m.n*m.b.e/2)*k0));bulles+=`<span class="bulle" style="left:${cx}px;bottom:${(k.y+Math.min(k.h,m.b.h+2))*kv}px">${N.size>1?`${N.size} livres`:esc(m.b.l.titre)}${cache?', derrière':''}</span>`}
  return`<${B} class="case${s?' r':''}${F.length?' trouve':''}" data-c="${k.i}-${k.b}" style="left:${x}px;bottom:${k.y*kv}px;width:${larg*k0}px;height:${k.h*kv}px;--c:${c};--t:${encre(c)}"${bouton?` aria-label="${esc(o.n)}, ligne ${k.i+1}, colonne ${k.b+1} : ${s?esc(s.n):'sans rayon'}, ${n0(n)} sur ${n0(n+k.encore)}"`:''}>${k.mis.filter(m=>m.z==devant).map(m=>`<span class="dos${T?.has(m.b.l.id)?' ici':''}" style="left:${(m.x-k.x)*k0}px;width:${m.n*m.b.e*k0}px;height:${Math.max(4,m.b.h*kv-20)}px;--e:${(m.b.e*k0).toFixed(2)}px;--d:${teinte(m.b.l.id,c)}"></span>`).join('')}${s||n?`<span class="etiq"><b>${s?esc(s.n):''}</b>${s?`<span>${n0(n)}<i>/${n0(n+k.encore)}</i></span>`:`<span>${n0(n)}</span>`}</span>`:''}${s&&bouton?'<i class="poignee"></i>':''}</${bouton?'button':'div'}>`}).join('');
 return`<div class="meuble" data-o="${o.id}" style="--bois:${o.c};width:${o.w*k0}px;height:${o.h*kv}px">${cases}${bulles}</div>`}})();
