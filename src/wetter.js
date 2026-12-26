const conditions={
 sunny:'Sonnig','clear-night':'Klare Nacht',partlycloudy:'Teils bewölkt',cloudy:'Bewölkt',fog:'Nebel',rainy:'Regen',pouring:'Starkregen',
 lightning:'Gewitter','lightning-rainy':'Gewitterregen',snowy:'Schnee','snowy-rainy':'Schneeregen',hail:'Hagel',windy:'Windig','windy-variant':'Wind & Wolken',exceptional:'Extremwetter',
 unknown:'Unbekannt',unavailable:'Keine Daten'
};
const finite=v=>typeof v==='number'||typeof v==='string'&&v.trim()?Number.isFinite(+v)?+v:null:null;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const escapeText=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
function celsius(v,u){
 const a=finite(v);
 if(a===null)return null;
 return u==='°F'||u==='F'?(a-32)/1.8:u==='K'?a-273.15:a;
}
function readWeather(entity,mode,ambient,sun,month=new Date().getMonth()+1){
 const key=entity==null?'unavailable':Object.hasOwn(conditions,entity.state)?entity.state:'unknown';
 const a=['unavailable','unknown'].includes(key)?{}:entity?.attributes??{};
 const temp=celsius(a.temperature,a.temperature_unit)??finite(ambient);
 const warm=mode==='cool'?true:['heat','defrost','first'].includes(mode)?false:
   key.startsWith('snowy')?false:temp!==null?temp>=15:month>=5&&month<=9;
 const night=key==='clear-night'||(key!=='sunny'&&sun==='below_horizon');
 const wind=key.startsWith('windy');
 const kph=({'m/s':3.6,'mph':1.609344,'kn':1.852,'kt':1.852,'km/h':1})[a.wind_speed_unit]??1;
 const speed=clamp((finite(a.wind_speed)??(wind?30:6))*(Number.isFinite(kph)?kph:1),0,100);
 const bearing=finite(a.wind_bearing);
 const dir=bearing!==null&&bearing>0&&bearing<180?-1:1;
 const cover=clamp(finite(a.cloud_coverage)??(key==='partlycloudy'?40:80),0,100);
 return {key,temp,warm,night,speed,dir,cover,label:conditions[key]};
}
function skyDefs(){
 return paint('sunlight','#ffffeb #fff8ac/0.75 #ffcf69/0.31 #ffc744/0.12 #ffc366/0','r')+
 paint('moonlight','#fff #aee4ff/0.64 #85c7ff/0.15 #478add/0','r')+
 paint('skyNight','#061432 #0c264e/0.98 #102448/0.89 #0c1b33/0.68 #061b38/0.6')+
 paint('skyRain','#112844 #34516e #687f98/0.92 #47647c/0.35 #193553/0.52')+
 paint('skyDay','#0e5caa #459edc/0.86 #b2e0fa/0.1 #c1eaf2/0')+
 paint('skyHead','#061225/0.85 #091c32/0.64 #051627/0')+
 paint('fog','#e6f4ff/0 #e0efff/0.68 #bfd1e1/0.75 #aac4d0/0')+
 paint('cloud','#fcfeff #e8f4ff #b4cfe6 #7595b8')+
 paint('stormCloud','#a9bacc #536b84 #3d5267 #34465c')+
 paint('mistBank','#e0ecfc/0.75 #bcd6e9/0.4 #5290ac/0','r');
}
function movingClouds(wx,w){
 const storm=!['partlycloudy','cloudy','windy-variant','snowy'].includes(wx.key);
 const count=(wx.key==='partlycloudy'?1:3)+Math.round(wx.cover*.055);
 return seq(2,j=>{
  const group=seq(count,i=>{
   const x=(i*93+j*137)%Math.ceil(w+100)-38,y=39+((i*73+j*59)%77),scale=(.54+((i*83+11*j)%63)/80)*(storm?1.32:1);
   return g(x,y,scale,`<path fill="${url(storm?'stormCloud':'cloud')}" d="M-59 8Q-61 -3 -46 -4Q-43 -17 -27 -14C-21 -38 13 -37 18 -15Q43 -24 49 -6Q69 -5 72 7C48 11 -15 20 -59 8Z"/>`);
  });
  return `<g opacity="${wx.key==='partlycloudy'?(j?.25:.46):j?.5:.68}" filter="url(#ms-blur)"><g class="msCloud" style="--dx:${(30+16*j)*wx.dir}px;animation-duration:${Math.max(3,14-wx.speed*.16)+j*2}s">${group}</g></g>`;
 });
}
function weatherFall(wx,w,front){
 const k=wx.key;
 const rain=['rainy','pouring','lightning-rainy','snowy-rainy'].includes(k);
 const snow=k.startsWith('snowy'),hail=k==='hail';
 if(!snow&&!hail&&!rain)return '';
 return (rain?['rain']:[]).concat(snow?['snow']:hail?['hail']:[]).map(type=>{
  const flake=type==='snow',fast=k==='pouring'||k==='lightning-rainy';
  const base=(flake?54:fast?82:40)*(front?.37:1);
  return seq(2,j=>{
   const speed=flake?5.8:fast?.65:1.04,dx=wx.dir*(6+wx.speed*(flake?1.92:1.12));
   const parts=seq(Math.ceil(base/2),i=>{
    const seed=13*i+79*j+(front?112:0),x=((seed*167.395)% (w+Math.abs(dx)+24))-Math.max(dx,0)-12,y=(seed*136.67)%266;
    const r=(.8+(seed%7)*.15)*(front?1.32:.93),length=fast?17:11;
    return type==='rain'?path(`M${x} ${y}l${dx*length/266} ${length}`,'#d7f0ff',front?1.35:.98):
     dot(x,y,r,flake?'#fff':'#c6ebff');
   });
   const row=seq(3,q=>g(-dx*q,-266*q,1,parts));
   return `<g class="msFall" style="--dx:${dx}px;opacity:${front?.52:j?.84:.64};animation-duration:${speed*(1+j*.35)*(front?.82:1)}s;animation-delay:-${j*.42+.6}s">${row}</g>`;
  });
 }).join('');
}
function outdoorScene(m,w,small){
 const wx=m.weather,k=wx.key,temp=m.ambient??wx.temp;
 const stars=wx.night?seq(30,i=>dot((43*i+21)%w,18+(i*i*13)%109,i%3?.72:1.32,'#d7f0ff',`class="star" style="animation-delay:-${.42*i}s"`)):'';
 const sun=k==='sunny'||k==='partlycloudy', moon=wx.night&&(k==='clear-night'||k==='partlycloudy');
 const storm=['pouring','rainy','hail','lightning','lightning-rainy','snowy-rainy','exceptional'].includes(k);
 const clouds=storm||['partlycloudy','cloudy','snowy','windy-variant'].includes(k);
 const light=wx.night?'skyNight':storm||k==='cloudy'||k.startsWith('snowy')?'skyRain':sun||k.startsWith('windy')?'skyDay':'';
 const sky=light?rect(0,0,w,266,0,url(light),'opacity="'+(wx.night?(wx.warm?.98:.56):storm?.88:wx.warm?.55:.72)+'"'):'';
 const sx=w-56,sy=96;
 const orb=moon?halo(sx,sy,45,45,'moonlight')+dot(sx,sy,12,'#e6f8ff')+dot(sx+4,sy-2,2.4,'#bed1e6')+dot(sx-3,sy+4,3.8,'#d3e2f0'):
   sun?g(sx,sy,1,halo(0,0,66,66,'sunlight','class="msShine"')+dot(0,0,12.5,'#fffce2')+dot(0,0,14,'none','stroke="#fff9cd" opacity=".7"')):'';
 const fog=k==='fog'?rect(0,34,w,198,0,url('fog'))+seq(3,i=>halo(w/2-47+i*32,97+i*33,w*.85,37,'mistBank',`class="msCloud" style="--dx:45px;animation-delay:-${i*2.7}s"`)):'';
 const fork=(k.startsWith('lightning')||k==='exceptional')?`<g class="msFlash">${halo(sx,88,120,128,'moonlight')}${path(`M${sx} 36l-33 48 20-6-33 54 48-66-22 8 26-38m-27 53 24 11 -8 16`,'#eff7ff',2.1)}</g>`:'';
 const gust=k.startsWith('windy')||k==='exceptional'?seq(6,i=>path(`M-12 ${104+16*i}q75 -32 140 -3t${w-110} -4`,'#e0f9ff',1.5,`class="msGust" opacity=".75" style="animation-delay:-${i*.36}s;animation-duration:${Math.max(.7,3-wx.speed*.04)}s;animation-direction:${wx.dir<0?'reverse':'normal'}"`)):'';
 const label=wx.label;
 return `<svg width="${w}" height="266" overflow="hidden" data-season="${wx.warm?'summer':'winter'}" data-weather="${k}" role="img" aria-label="${escapeText(label)}">
 <svg width="${w}" height="266" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="hidden">
 <use href="#ms-rooms"/><use href="#ms-summer" class="msSummer" opacity="${wx.warm?1:0}"/></svg>
 <g>${sky}${stars}${orb}${clouds?movingClouds(wx,w):''}${fog}${fork}${gust}${weatherFall(wx,w,false)}</g>
 ${rect(0,0,w,266,0,url('shadowBottom'))}
 ${breeze(-40,190,.73)}
 ${outdoor(w/2-87,128,172)}
 <g pointer-events="none">${weatherFall(wx,w,true)}</g>
 ${rect(0,0,w,96,0,url('skyHead'))}
 ${textAt(small?17:20,34,'Multisplit EG',small?24:20,white,650)}${stateDot(small?22:25,60,m.state,small?21:15)}
 ${end(w-18,60,n(temp)+'°',small?24:20,white,630)}
 </svg>`;
}
