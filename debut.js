/* Avant l'affichage : la couleur et la taille de texte choisies sur cet appareil */
try{const d=document.documentElement.dataset;d.theme=localStorage.getItem('tv-apparence')||'clair';d.texte=localStorage.getItem('tv-texte')||''}catch(e){}
/* Anciens liens vers le van en 3D, quand il était sur la page d'accueil */
if(/(\/|index\.html)$/.test(location.pathname)){const vieux=()=>{const h=location.hash;if(/^#(van|phase|ajouter)=/.test(h))location.replace('van.html'+h)};vieux();addEventListener('hashchange',vieux)}
