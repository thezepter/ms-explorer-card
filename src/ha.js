// Multisplit Explorer 1.0.0 · Die Karte liest lokale HA-Zustände und sendet keine Gerätebefehle.
const cardName='ms-explorer-card';
const defaults={type:'custom:'+cardName,design:'rooms',variant:'detail',entity:'weather.forecast_home',outdoor:{},rooms:[{name:'Raum 1',motif:'office'}]};
const fields={outdoor:{status:'Betriebsstatus',ambient:'Außentemperatur',watts:'Strom in W',power:'Wärme in W',cool_power:'Kälte in W (optional)',cop:'COP'},
 room:{climate:'Klimagerät',status:'Betriebsstatus',temperature:'Raumtemperatur',inlet:'Ansaugtemperatur',outlet:'Auswurftemperatur',delta:'Temperaturdifferenz',power:'Wärme in W',cool_power:'Kälte in W (optional)',flow:'Luftmenge in m³/h'}};
function configuration(raw){
 const cfg={...defaults,...raw};
 if(!Array.isArray(cfg.rooms)||cfg.rooms.length===0)cfg.rooms=defaults.rooms;
 return {...cfg,outdoor:{...cfg.outdoor},rooms:cfg.rooms.map((r,i)=>({...r,motif:chooseMotif(r?.motif,i)}))};
}
function modeOf(v){
 const s=String(v??'').trim().toLowerCase();
 if(/^(heiz|heat)/.test(s))return 'heat';
 if(/^(kühl|kuehl|cool)/.test(s))return 'cool';
 if(/^(abtauen|defrost)/.test(s))return 'defrost';
 if(['läuft','running','on','fan','fan_only','dry'].includes(s))return 'running';
 if(['bereit','idle','standby'].includes(s))return 'idle';
 if(['aus','off'].includes(s))return 'off';
 return 'unknown';
}
const modeName={heat:'Heizen',cool:'Kühlen',idle:'Bereit',off:'Aus',defrost:'Abtauen',running:'Läuft',unknown:'Unbek.'};
const limited=(v,max)=>{const a=String(v??'');return escapeText(a.length>max?a.slice(0,max-1)+'…':a)};
function liveModel(c,hass){
 const states=hass?.states??{},o=c.outdoor;
 const entity=id=>id?states[id]:undefined, state=id=>entity(id)?.state;
 const attr=(id,k)=>!['unknown','unavailable'].includes(state(id))?entity(id)?.attributes?.[k]:undefined;
 const val=id=>finite(state(id));
 const temperature=id=>celsius(state(id),attr(id,'unit_of_measurement'));
 const mainTemp=temperature(o.ambient);
 const power=id=>{const v=val(id);return v===null?null:v*(attr(id,'unit_of_measurement')==='kW'?1000:1)};
 const data=c.rooms.map((r,id)=>{
  const climate=r.climate;
  const hvac=attr(climate,'hvac_action');
  let mode=modeOf(r.status?state(r.status):hvac??state(climate));
  const operation=modeOf(hvac??state(climate));
  if(mode==='running'&&['heat','cool'].includes(operation))mode=operation;
  const fan=String(attr(climate,'fan_mode')??'–');
  const type=({quiet:'Leise',low:'Niedrig',medium:'Mittel',high:'Hoch',auto:'Auto',silent:'Leise',turbo:'Turbo'})[fan.toLowerCase()]??fan;
  const current=r.temperature?(temperature(r.temperature)??finite(attr(r.temperature,'current_temperature'))):finite(attr(climate,'current_temperature'));
  return {id,mode,climate,css:cssOf(mode),run:['heat','cool','running'].includes(mode),status:modeName[mode],
   name:limited(r.name||('Raum '+(id+1)),13),model:limited(r.model||'Innengerät',17),motif:r.motif,image:acceptedImage(r.image),
   set:finite(attr(climate,'temperature')),temp:current,fan:limited(type,9),inlet:temperature(r.inlet),outlet:temperature(r.outlet),
   delta:val(r.delta),power:power(r.power),flow:val(r.flow)};
 });
 let mode=modeOf(state(o.status));
 const inferred=data.find(r=>r.mode==='cool'||r.mode==='heat')?.mode;
 if(!o.status)mode=inferred??data.find(r=>r.mode==='running')?.mode??data[0]?.mode??'unknown';
 if(mode==='running'&&inferred)mode=inferred;
 const cool=mode==='cool';
 const weather=readWeather(entity(c.entity),mode,mainTemp,state('sun.sun'));
 const coolingPower=cool&&!!(o.cool_power||c.rooms.some(r=>r.cool_power));
 if(coolingPower)data.forEach((r,i)=>{r.power=power(c.rooms[i].cool_power)});
 return {css:cssOf(mode),state:modeName[mode],run:['heat','cool','running'].includes(mode),cool,
  title:limited(c.title||'Multisplit',13),outModel:limited(o.model||'Außengerät',14),ambient:mainTemp??weather.temp,weather,watts:power(o.watts),total:power(coolingPower?o.cool_power:o.power),
  cop:val(o.cop),powerLabel:coolingPower?'Kälte':'Wärme',rooms:data,visible:data};
}
const baseCSS=`/*CARD-CSS*/
#ms-demo{font-family:"Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums}
#ms-demo .lib{position:absolute;overflow:hidden}
#ms-demo .unknown,#ms-demo .running{--hue:#b4cadf;--jets:url(#ms-icejets);--spark:#ccf6ff}
#ms-demo .running{--hue:#6ee6ff}
#ms-demo .tile{display:block;width:100%;height:auto;overflow:hidden}
#ms-demo .part{cursor:pointer}
#ms-demo .part:focus-visible{outline:2px solid #6befff;outline-offset:-2px}
#ms-demo .rail{width:100%;overflow:auto;scrollbar-width:thin;scrollbar-color:#506985 #0c1726}
#ms-demo ha-card{display:block;background:transparent;box-shadow:none;border:none}
:host{display:block;min-width:0;max-width:100%}
`;
class Explorer extends HTMLElement{
 static getConfigElement(){return document.createElement(cardName+'-editor')}
 static getStubConfig(){return configuration({})}
 constructor(){
  super();const shadow=this.attachShadow({mode:'open'});
  shadow.innerHTML='<style>'+baseCSS+'</style><div id="ms-demo"><svg aria-hidden="true" class="lib" width="0" height="0">'+library()+'</svg><ha-card><div class="rail"></div></ha-card></div>';
  this.hostEl=shadow.querySelector('#ms-demo');this.rail=shadow.querySelector('.rail');
  this.rail.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();this.details(e)}});
  this.rail.addEventListener('click',e=>this.details(e));
 }
 details(e){
  const node=e.target.closest('[data-device]');if(!node)return;
  const id=Number(node.dataset.device),r=this.cfg.rooms[id];
  const entityId=id<0?this.cfg.outdoor.status||this.cfg.entity:r?.climate||r?.status;
  if(entityId)this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId},bubbles:true,composed:true}));
 }
 setConfig(raw){this.cfg=configuration(raw);this.previous=null;this.renderCard()}
 set hass(v){this.h=v;this.renderCard()}
 getCardSize(){return this.cfg?.variant==='compact'?4:7}
 getGridOptions(){return {columns:12,rows:'auto',min_columns:6}}
 renderCard(){
  if(!this.h||!this.cfg)return;
  const m=liveModel(this.cfg,this.h);
  const stamp=JSON.stringify(m);
  if(stamp===this.previous)return;
  this.previous=stamp;
  const small=this.cfg.variant==='compact',v=this.cfg.design==='flow'?0:1;
  this.hostEl.classList.toggle('paused',this.cfg.animation===false||matchMedia('(prefers-reduced-motion: reduce)').matches);
  update(this.rail,renderers[v][small?2:1](m).replaceAll(' vergrößern',' – Details'));
  adaptSize(this.rail,small);
 }
}
class ExplorerEditor extends HTMLElement{
 constructor(){
  super();this.root=this.attachShadow({mode:'open'});
  this.root.innerHTML=`<style>
   :host{display:block;color:var(--primary-text-color,#243442);font:14px/1.5 "Segoe UI",system-ui,sans-serif}
   *{box-sizing:border-box} .lib{position:absolute;overflow:hidden}
   label{display:grid;font-size:13px;font-weight:550;gap:4px;min-width:0}
   .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:10px}
   input,select,button{padding:10px;border:1px solid var(--divider-color,#8593a6);color:inherit;background:var(--card-background-color,#fff);border-radius:9px;font:inherit;min-width:0}
   button,select,summary{cursor:pointer}
   details{border:1px solid var(--divider-color,#8593a6);border-radius:14px;margin:12px 0;padding:12px}
   summary{font-weight:600}details[open] summary{margin-bottom:13px}
   .pics{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:6px;margin:10px 0}
   .motif{font-size:11px;padding:4px;line-height:1.6} .motif svg{display:block;width:100%;height:auto}
   button[aria-pressed=true]{border:2px solid var(--primary-color,#0c9cd5);padding:3px}
   .actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}button:disabled{opacity:.42}
   .block{margin:12px 0} .check{display:flex;align-items:center;margin-top:12px}
  </style><svg class="lib" aria-hidden="true" width="0" height="0">${library()}</svg><div id="editor"></div><datalist id="entities"></datalist><datalist id="climates"></datalist><datalist id="weather"></datalist>`;
  this.el=this.root.querySelector('#editor');
  this.el.addEventListener('change',e=>this.change(e));
  this.el.addEventListener('click',e=>this.action(e));
 }
 setConfig(c){
  const next=configuration(c);
  if(this.cfg&&JSON.stringify(this.cfg)===JSON.stringify(next))return;
  this.cfg=next;this.draw()
 }
 set hass(h){
  const s=h?.states??{};
  if(this.stateCount===Object.keys(s).length)return;
  this.stateCount=Object.keys(s).length;
  const ids=Object.keys(s).sort();
  for(const [key,re] of [['entities',/^(sensor|climate)\./],['weather',/^weather\./],['climates',/^climate\./]]){
   const list=this.root.querySelector('#'+key);
   list.replaceChildren(...ids.filter(v=>re.test(v)).map(v=>{const o=document.createElement('option');o.value=v;return o}));
  }
 }
 emit(){
  this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:configuration(this.cfg)},bubbles:true,composed:true}));
 }
 change(e){
  const t=e.target,k=t.dataset.key;if(!k)return;
  const i=t.closest('[data-id]')?.dataset.id;
  const obj=i==='out'?this.cfg.outdoor:i!==undefined?this.cfg.rooms[+i]:this.cfg;
  const next=t.type==='checkbox'?t.checked:t.value.trim();
  if(k==='image'&&next&&!acceptedImage(next)){t.setCustomValidity('Bitte /local/… oder eine Bild-URL eingeben.');t.reportValidity();return}
  t.setCustomValidity('');
  obj[k]=next;
  if(k==='design'||k==='image'||k==='name')this.draw();this.emit();
 }
 action(e){
  const b=e.target.closest('button');if(!b)return;
  const id=Number(b.closest('[data-id]')?.dataset.id),arr=this.cfg.rooms,what=b.dataset.action;
  if(b.dataset.motif){arr[id].motif=b.dataset.motif;delete arr[id].image}
  if(what==='add')arr.push({name:'Raum '+(arr.length+1),motif:chooseMotif('',arr.length)});
  if(what==='drop'&&arr.length>1)arr.splice(id,1);
  if(what==='up'||what==='down'){const to=id+(what==='down'?1:-1);if(arr[to])[arr[id],arr[to]]=[arr[to],arr[id]]}
  this.draw(what==='add'?arr.length-1:null);this.emit();
 }
 draw(open=null){
  const c=this.cfg,rooms=c.design!=='flow';
  const expanded=new Set([...this.el.querySelectorAll('details[open]')].map(t=>t.dataset.id));
  const input=(object,key,name,list='',ph='')=>`<label>${name}<input data-key="${key}" value="${escapeText(object[key])}" placeholder="${ph}" ${list?'list="'+list+'"':''}></label>`;
  const select=(key,name,opts)=>`<label>${name}<select data-key="${key}">${Object.entries(opts).map(([v,s])=>`<option value="${v}" ${c[key]===v?'selected':''}>${s}</option>`).join('')}</select></label>`;
  const sensors=(o,dict)=>Object.entries(dict).map(([k,name])=>input(o,k,name,k==='climate'?'climates':'entities')).join('');
  this.el.innerHTML=`<div class="cols">${select('design','Design',{flow:'01 · Wärmefluss',rooms:'03 · Raumansicht'})}${select('variant','Format',{detail:'Detail',compact:'Kompakt'})}</div>
   ${rooms?'':`<div class="block">${input(c,'title','Titel im Wärmefluss','','Multisplit')}</div>`}
   <div class="block">${input(c,'entity','Wetter-Entität','weather','weather.forecast_home')}</div>
   <label class="check"><input type="checkbox" data-key="animation" ${c.animation===false?'':'checked'}>Animationen</label>
   <details data-id="out" ${expanded.has('out')?'open':''}><summary>Außengerät</summary><div class="cols">${input(c.outdoor,'model','Modell')}${sensors(c.outdoor,fields.outdoor)}</div></details>
   ${c.rooms.map((r,i)=>`<details data-id="${i}" ${expanded.has(String(i))||i===open?'open':''}><summary>${i+1} · ${escapeText(r.name||'Innengerät')} ${rooms?' · '+(r.image?'Eigenes Bild':motifs[r.motif][0]):''}</summary>
   <div class="cols">${input(r,'name','Raumname')}${input(r,'model','Modell')}</div>
   ${rooms?`<div class="pics">${pictureGrid(r.image?'':r.motif)}</div><div class="block">${input(r,'image','Eigenes Raumbild statt Motiv','','/local/multisplit/bild.webp')}</div>`:''}
   <div class="cols">${sensors(r,fields.room)}</div>
   <div class="actions"><button type="button" data-action="up" ${i?'':'disabled'}>← Links</button><button type="button" data-action="down" ${i+1<c.rooms.length?'':'disabled'}>Rechts →</button><button type="button" data-action="drop" ${c.rooms.length<2?'disabled':''}>Entfernen</button></div></details>`).join('')}
   <button type="button" data-action="add">+ Innengerät hinzufügen</button>`;
 }
}
if(!customElements.get(cardName)){
 customElements.define(cardName+'-editor',ExplorerEditor);
 customElements.define(cardName,Explorer);
 (window.customCards??=[]).push({type:cardName,name:'Multisplit Explorer',description:'Wärmefluss oder Raumansicht mit animiertem Wetter',preview:true});
}
