const cssOf=k=>k+(k==='heat'||k==='cool'||k==='running'?' run':'');
const library=()=>commonParts()+`<defs>
 ${paint('bg','#182a3d #101c2b #0c1521','d')}
 ${paint('panel','#1a2a3a #122131 #112032','d')}
 ${paint('deep','#132638 #0b1828 #07121e','d')}
 ${paint('night','#122638 #0e1b29 #0b1623')}
 ${paint('shadowTop','#081322/0.8 #091426/0 #081321/0')}
 ${paint('shadowBottom','#0e1c2a/0 #0e1c2a/0 #0e1c2a/0 #0e1c2a/0 #0e1c2a/0.15 #0e1b29/0.96')}
 <image id="ms-rooms" href="data:image/webp;base64,ROOMS_IMAGE" width="300" height="100" preserveAspectRatio="none"/><image id="ms-extra" href="data:image/webp;base64,EXTRA_IMAGE" width="300" height="100" preserveAspectRatio="none"/>
 <linearGradient id="ms-wall-fade" x2="0" y2="1">
  <stop offset=".811" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <mask id="ms-wall-mask" maskUnits="userSpaceOnUse" x="100" y="0" width="100" height="61.33">
  <path d="M100 0H200V61.33H164.9V50.28H125.36V61.33H100Z" fill="url(#ms-wall-fade)"/>
 </mask>
 <g id="ms-fun">
  <image href="data:image/webp;base64,FUN_IMAGE" width="200" height="100" preserveAspectRatio="none"/>
  <image href="data:image/webp;base64,WALL_IMAGE" x="100" width="100" height="61.33" preserveAspectRatio="none" mask="url(#ms-wall-mask)"/>
 </g>
 <image id="ms-summer" href="data:image/webp;base64,SUMMER_IMAGE" width="100" height="100" preserveAspectRatio="none"/>
 ${skyDefs()}</defs>`;
// Identische Knoten behalten ihren Animationsfortschritt, auch wenn ein Messwert wechselt.
function patch(old,fresh){
 if(old.nodeName!==fresh.nodeName){old.replaceWith(fresh);return}
 if(old.nodeType===3){if(old.data!==fresh.data)old.data=fresh.data;return}
 for(const a of [...old.attributes]) if(!fresh.hasAttribute(a.name))old.removeAttribute(a.name);
 for(const a of fresh.attributes)if(old.getAttribute(a.name)!==a.value)old.setAttribute(a.name,a.value);
 if(old.childNodes.length!==fresh.childNodes.length){old.replaceChildren(...fresh.childNodes);return}
 [...fresh.childNodes].forEach((el,i)=>patch(old.childNodes[i],el));
}
function update(host,svg){
 if(!host.firstElementChild){host.innerHTML=svg;return}
 const tpl=document.createElement('template');tpl.innerHTML=svg;
 patch(host.firstElementChild,tpl.content.firstElementChild);
}
