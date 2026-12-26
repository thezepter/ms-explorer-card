const root=document.getElementById('ms-demo'), $=s=>root.querySelector(s);
const toggleIcon=(d,w=18)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true">${path(d,'currentColor',2)}</svg>`;
const scenes={first:'Büro heizt',heat:'Alle heizen',cool:'Kühlen',defrost:'Abtauen',idle:'Bereit',off:'Aus'};
const views=renderers;
const images=Object.keys(motifs).map(motif=>({motif,image:''}));
let selection=0;
const examples=[
 ['Büro','SRK20ZSX-WF',20.5,22,21,28.5,7.5,1200,'Mittel',480],
 ['Wohnküche','SRK25ZSX-WF',21.5,21,21.5,21.5,0,0,'Niedrig',0],
 ['Schlafzimmer','Innengerät 3',20.9,21,21.3,25.9,4.6,832,'Auto',540],
 ['Wohnzimmer','Innengerät 4',21.4,22,22,26.2,4.2,731,'Mittel',520],
 ['Esszimmer','Innengerät 5',21.1,21,21.8,25.6,3.8,693,'Auto',545],
 ['Badezimmer','Innengerät 6',22.4,23,23.1,28,4.9,880,'Mittel',540],
 ['Kino','Innengerät 7',21.7,21,21.5,26.8,5.3,936,'Leise',528]
];
let custom=null;
let scene='first',count=2,model,zoomed=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;

function scenario(){
 const off=scene==='off'||!!custom&&!custom.some(Boolean),cool=scene==='cool'&&!off,df=scene==='defrost',idle=scene==='idle',run=!(df||idle||off);
 const rooms=examples.slice(0,count).map(([name,type,temp,set,inlet,outlet,delta,power,fan,flow],id)=>{
  let stateKey=custom?(custom[id]?scene:'off'):scene==='first'?(id===0?'heat':'off'):scene;
  if(scene==='heat'&&id===1){power=1660;outlet=31.5;delta=10;flow=498}
  if(cool){if(id===1)flow=498;temp=24.8+id*.2;set=id%2?23:22;inlet=26+id*.4;outlet=17.7+id*.5;delta=outlet-inlet;power=Math.round(-delta*flow*.333)}
  if(df||idle||off||stateKey==='off'&&(id>1||custom)){power=0;outlet=inlet-.2;delta=-.2;flow=0}
  return {...images[id],id,name:escapeText(images[id].title||name),model:type,temp,set,inlet,outlet,delta,power,fan,flow,status:({heat:'Heizen',cool:'Kühlen',defrost:'Abtauen',idle:'Bereit',off:'Aus'})[stateKey],css:cssOf(stateKey),run:['heat','cool'].includes(stateKey)};
 });
 const total=rooms.reduce((s,r)=>s+r.power,0);
 const watts=run?(scene==='first'?375:Math.round(total/(cool?3.61:3.34))):(df?472:idle?7:0);
 return {css:cssOf(off?'off':scene==='first'?'heat':scene),cool,run,state:off?'Aus':scene==='first'||scene==='heat'?'Heizen':scenes[scene],outModel:count===2?'SCM45ZS-W':'Beispielgerät',ambient:cool?29:df?-3:5,powerLabel:cool?'Kälte':'Wärme',total,watts,cop:scene==='first'?3.2:run?total/watts:null,rooms,visible:rooms,weather:demoWeather(cool,df,off)};
}
function demoWeather(cool,df,off){
 let k=$('#weather').value;
 if(k==='auto')k=cool?'sunny':df?'snowy':'clear-night';
 return readWeather({state:k,attributes:{temperature:cool?29:df?-3:5}},off?'off':scene,null);
}
$('.lib').innerHTML=library();
$('#weather').innerHTML='<option value="auto">Passend zum Betrieb</option>'+Object.entries(conditions).map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const design=()=>Number($('#design').value);
$('#design').onchange=refresh;
$('#weather').onchange=refresh;
$('#assigned').onclick=e=>{
 const b=e.target.closest('button[data-room]');if(!b)return;
 selection=Number(b.dataset.room);
 $('#chooseLabel').textContent='Raumbild · Innengerät '+(selection+1);
 $('#nameField').value=images[selection].title||examples[selection][0];
 $('#choices').innerHTML=pictureGrid(images[selection].image?'':images[selection].motif);
 $('#file').value='';$('#fileError').textContent='';$('#pick').showModal();
};
$('#nameField').oninput=e=>{images[selection].title=e.target.value.trim();refresh()};
$('#nameField').onkeydown=e=>{if(e.key==='Enter')$('#pick').close()};
$('#cancelPick').onclick=()=>$('#pick').close();
$('#choices').onclick=e=>{
 const b=e.target.closest('button[data-motif]');if(!b)return;
 if(images[selection].image)URL.revokeObjectURL(images[selection].image);
 images[selection]={...images[selection],motif:b.dataset.motif,image:''};refresh();$('#pick').close()
};
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const img=new Image(),src=URL.createObjectURL(f),selected=selection;
 try{
  if(!/^image\/(?:png|jpeg|webp|gif|avif)$/.test(f.type))throw Error();
  img.src=src;await img.decode();
  if(!$('#pick').open||selection!==selected){URL.revokeObjectURL(src);return}
  if(images[selected].image)URL.revokeObjectURL(images[selected].image);
  images[selected].image=src;refresh();$('#pick').close()
 }catch{URL.revokeObjectURL(src);$('#fileError').textContent='Dieses Bild konnte nicht geladen werden.'}
};
$('#modes').innerHTML=Object.entries(scenes).map(([k,title])=>`<button type="button" data-state="${k}">${title}</button>`).join('');
$('#list').innerHTML=views.map(([name],i)=>`<section><h2><small>${i?'03':'01'}</small>${name}</h2><div class="pair">${['wide','small'].map((fmt,j)=>`<div class="example ${fmt}"><div class="caption"><div class="size">${j?'KOMPAKT':'DETAIL'} <button aria-label="${name} ${j?'kompakt':'groß'} vergrößern" type="button" class="expand" data-view="${i}" data-size="${j}">${toggleIcon('M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',15)}</button></div></div><div class="render" id="view${i}${j}"></div></div>`).join('')}</div></section>`).join('');
function refresh(){
 model=scenario();
 root.querySelectorAll('[data-state]').forEach(el=>el.setAttribute('aria-pressed',custom?false:el.dataset.state===scene));
 const i=design();
 $('#wxField').hidden=$('#pictures').hidden=!i;
 root.classList.toggle('many',count>2);
 $('#assigned').innerHTML=model.rooms.map(r=>`<button data-room="${r.id}" type="button" aria-label="Bild für ${r.name} wählen">${thumb(r)}<span>${r.name}<small>${r.image?'Eigenes Foto':motifs[r.motif][0]}</small></span><i>⌄</i></button>`).join('');
 root.querySelectorAll('section').forEach((section,j)=>{
  section.hidden=j!==i;
  if(j===i)[0,1].forEach(size=>{
   const host=$('#view'+i+size);
   update(host,views[i][1+size](model));adaptSize(host,size);
  })
 });
 if(zoomed)drawZoom();
}
function pauseUpdate(){
 root.classList.toggle('paused',paused);
 $('#pause').innerHTML=toggleIcon(paused?'M6 4l13 8-13 8z':'M8 5v14M16 5v14');
 $('#pause').setAttribute('aria-label',paused?'Animationen starten':'Animationen pausieren');
 $('#pause').setAttribute('aria-pressed',paused);
}
function drawZoom(){
 const {id,view,size,cut}=zoomed;
 const full=id===undefined;
 $('#zoom').classList.toggle('full',full);
 $('.bottom').hidden=full;
 if(full){
  $('#detailTitle').textContent=views[view][0]+(size?' · Kompakt':' · Detail');
  update($('#detail'),views[view][1+size](model));adaptSize($('#detail'),size);return
 }
 const ext=id<0,r=ext?model:model.rooms[id],active=r.run;
 $('#detailTitle').textContent=(ext?'Außengerät':images[id].title||examples[id][0])+' · '+(ext?model.outModel:r.model);
 $('#cut').textContent=cut?'Gehäuse zeigen':'Schnittbild zeigen';
 $('#switch').textContent=(ext?'Anlage':images[id].title||examples[id][0])+(active?' ausschalten':model.cool?' kühlen':' heizen');
 const pairs=ext?[['Außenluft',n(model.ambient)+' °C'],['Strom',n(model.watts,0)+' W'],[model.powerLabel,n(model.total,0)+' W'],['COP',n(model.cop,2)]]:
 [['Raum',roomT(r.temp,true)+' / '+setT(r)],['Ansaug',n(r.inlet)+' °C'],['Auswurf',n(r.outlet)+' °C'],['ΔT',n(r.delta)+' K'],[model.powerLabel,n(r.power,0)+' W'],['Lüfter',r.fan+' · '+n(r.flow,0)+' m³/h']];
 const start=ext?117:91;
 if(window.innerWidth<650){
  const y=ext?309:276;
  const h=y+pairs.length*36-7;
  update($('#detail'),frame(380,h,
    halo(190,138,220,170)+rect(8,15,365,220,0,url('dots'))+
    (ext?stand(190,257,280)+outdoor(49,60,282,cut):g(0,0,1,indoor(40,68,300,cut),'device '+r.css))+
    chip(190,30,ext?model.state:r.status)+
    pairs.map(([k,v],i)=>textAt(21,y+36*i,k,16,muted)+end(359,y+36*i,v,17,white,600)+path(`M21 ${y+9+36*i}H359`,edge)).join(''),r.css));return
 }
 update($('#detail'),frame(720,358,
   halo(185,180,254,182)+rect(8,15,350,310,0,url('dots'))+
   (ext?stand(190,293,304)+outdoor(23,60,338,cut):g(0,0,1,indoor(26,91,325,cut),'device '+r.css))+
   chip(541,39,ext?model.state:r.status,1.14)+
   pairs.map(([k,v],i)=>textAt(383,start+45*i,k,17,muted)+end(693,start+45*i,v,18,white,600)+path(`M383 ${start+13+45*i}H693`,edge)).join(''),r.css));
}
$('#modes').addEventListener('click',e=>{const b=e.target.closest('[data-state]');if(b){custom=null;scene=b.dataset.state;refresh()}});
$('#units').onchange=e=>{custom=null;count=Number(e.target.value);refresh()};

$('#pause').onclick=()=>{paused=!paused;pauseUpdate()};
function show(target){
 const el=target.closest('[data-device],.expand');if(!el)return;
 const section=el.closest('section');
 if(!section&&(!zoomed||zoomed.id!==undefined))return;
 const view=section?[...root.querySelectorAll('section')].indexOf(section):zoomed.view;
 if(el.hasAttribute('data-device'))zoomed={view,id:Number(el.dataset.device),cut:false};
 else zoomed={view,size:Number(el.dataset.size)};
 drawZoom();if(!$('#zoom').open)$('#zoom').showModal();
}
root.addEventListener('click',e=>show(e.target));
root.addEventListener('keydown',e=>{if(e.target.hasAttribute('data-device')&&['Enter',' '].includes(e.key)){e.preventDefault();show(e.target)}});
$('#zoom').onclose=()=>{zoomed=null;$('#detail').replaceChildren()};
$('#zoom').addEventListener('click',e=>{if(e.target===$('#zoom'))$('#zoom').close()});
$('#close').onclick=()=>$('#zoom').close();
$('#switch').onclick=()=>{
 if(zoomed.id<0){custom=null;scene=model.run?'off':'heat'}
 else{
  custom=model.rooms.map(r=>r.id===zoomed.id?!r.run:r.run);
  scene=model.cool?'cool':'heat';
 }
 refresh();
};
$('#cut').onclick=()=>{zoomed.cut=!zoomed.cut;drawZoom()};
window.addEventListener('resize',()=>{if(zoomed)drawZoom()});
pauseUpdate();refresh();
