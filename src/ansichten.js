const white='#f3f8ff',muted='#a9bdd1',mint='#69f2d5',blue='#6ddffb',amber='#ffad64',tone='var(--hue)',edge='#2d435a';
const textAt=(x,y,s,size=14,fill=white,weight=500,anchor='start',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${s}</text>`;
const mid=(x,y,s,size=14,fill=white,weight=500,extra='')=>textAt(x,y,s,size,fill,weight,'middle',extra);
const end=(x,y,s,size=14,fill=white,weight=500,extra='')=>textAt(x,y,s,size,fill,weight,'end',extra);
const label=(x,y,s,size=11,anchor='start')=>textAt(x,y,s,size,muted,650,anchor,'letter-spacing="1.45"');
const n=(x,d=1)=>x==null?'–':x.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const roomT=(v,exact=false)=>n(v,exact && Math.round(100*v)%10!==0?2:1)+'°';
const setT=r=>'Soll '+n(r.set,Number.isInteger(r.set)?0:1)+'°';
const unit=(s,size=14,fill=muted)=>`<tspan font-size="${size}" font-weight="500" fill="${fill}"> ${s}</tspan>`;
const icons={
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
 heat:'M12 2c1 6-7 7-7 13a7 7 0 0 0 14 0c0-4-1-6-3-8 0 3-2 4-2 4 1-4-1-7-2-9ZM12 14c-1 3-3 3-3 5a3 3 0 0 0 6 0c0-2-2-3-3-5Z',
 snow:'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M7 19l1-4-4-1M17 5l-1 4 4 1',
 temp:'M9 14V5a3 3 0 1 1 6 0v9a5 5 0 1 1-6 0Zm3-5v9M18 5h3M18 9h2',
 air:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M3 16h10a3 3 0 1 1-3 3',
 gauge:'M3 18a10 10 0 1 1 18 0H3ZM12 14l5-6M5 10l1 1m5-5v1m8 6h-1M13 14a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
 right:'M3 12H21M15 6l6 6-6 6',
 office:'M3 4H21V16H3ZM12 16v4m-5 0h10',
 kitchen:'M5 3v6q0 3 3 3t3-3V3M8 3v18M19 3q-5 3-4 12h4M19 3v18'
};
function icon(id,x,y,w,color=blue){return g(x-w/2,y-w/2,w/24,path(icons[id],color,1.8))}
function emblem(x,y,w){
 return g(x,y,w/48,`<path d="M1 22C13 20 24 11 23 5C41 7 52 21 43 34Q45 13 24 15C17 16 13 21 1 22Z" fill="#85f8ff"/>
 <path d="M0 29C15 30 25 12 38 22C45 28 39 40 30 42C37 31 33 25 24 28Q10 35 0 29Z" fill="url(#ms-badge)"/>
 <path d="M5 35C14 40 24 29 30 32C34 39 19 50 5 35Z" fill="#4aaffc"/>`);
}
function stateDot(x,y,status,size=13,a='start'){
 let shift=a==='middle'?-(status.length*size*.253+6):0;
 return g(x+shift,y,1,dot(0,-size*.33,3.8,tone)+dot(0,-size*.33,6,tone,'opacity=".32" filter="url(#ms-blur)"')+textAt(11,0,status,size,tone,650));
}
function chip(x,y,status,s=1){
 const w=43+status.length*7.3;
 return g(x,y,s,rect(-w/2,-16,w,32,16,'#111f2e')+rect(-w/2,-16,w,32,16,tone,'fill-opacity=".085" stroke="var(--hue)" stroke-opacity=".38"')+stateDot(0,5,status,14,'middle'));
}
function frame(w,h,inner,c){
 return `<svg xmlns="http://www.w3.org/2000/svg" class="tile ${c}" role="group" aria-label="Multisplit, ${({heat:'Heizen',cool:'Kühlen',idle:'Bereit',off:'Aus',defrost:'Abtauen',running:'Läuft'})[c.split(' ')[0]]||'Status offen'}" viewBox="0 0 ${w} ${h}">${rect(0,0,w,h,0,url('bg'))}${inner}${rect(.8,.8,w-1.6,h-1.6,h===400?26:19,'none','stroke="#486078" stroke-opacity=".62" stroke-width="1.6" pointer-events="none"')}</svg>`;
}
function target(i,c,body,label){
 return `<g class="part ${c}" role="button" tabindex="0" aria-label="${label} vergrößern" data-device="${i}">${body}</g>`;
}
function metrics(x,y,w,m,small=false){
 const step=w/3;
 return g(x,y,1,[[m.watts,'Strom','bolt',blue],[m.total,m.powerLabel,m.cool?'snow':'heat',m.cool?blue:amber],[m.cop,'COP','gauge',mint]].map(([v,t,id,clr],i)=>{
 const center=step*(i+.5), size=small?12:14;
 return (i?path(`M${i*step} 1v${small?32:43}`,edge):'')+
 icon(id,center-t.length*size*.28-5,6,small?14:17,clr)+mid(center+10,11,t,size,muted,550)+mid(center,small?34:42,n(v,i===2?2:0)+(i!==2?unit('W',small?13:15):''),small?19:24,i===2?mint:i===1&&v?clr:white,650);
 }).join(''));
}
function airTemps(x,y,w,r,size=16){
 return g(x,y,1,textAt(0,0,n(r.inlet)+'°',size,'#98d9ff',650)+(w<190?icon('right',w/2,-size*.3,size,muted):'')+end(w,0,n(r.outlet)+'°',size,r.run?tone:muted,650));
}
function roomA(r,y,solo,model){
 const h=solo?362:176;
 return target(r.id,r.css,g(351,y,1,`
 ${rect(0,0,430,h,19,url('panel'),'stroke="var(--hue)" stroke-opacity=".32"')}
 ${rect(1,1,428,h-2,18,'var(--hue)','opacity=".024"')}
 ${textAt(22,33,r.name,r.name.length>10?18:21,white,650)}${stateDot(r.name.length<6?93:r.name.length>10?197:167,32,r.status,13)}
 ${textAt(22,53,r.model,12,muted,500)}
 ${end(409,37,roomT(r.temp,true),30,white,620,'letter-spacing="-.8"')}${end(408,56,setT(r),14,muted)}
 ${halo(99,105,143,78,'halo','opacity=".32"')}${indoor(19,solo?68:67,solo?174:163)}
 ${solo?g(204,105,1,textAt(0,0,model.powerLabel,15,muted)+end(202,0,n(r.power,0)+' W',24,tone,650)+path('M0 19H202',edge)+textAt(0,47,'Lüfter',15,muted)+end(202,47,r.fan,17,white,600)+textAt(0,78,'Luftstrom',15,muted)+end(202,78,n(r.flow,0)+' m³/h',17,white,600)):g(205,78,1,`
 ${textAt(0,0,'Ansaug',12,muted)}${end(203,0,'Auswurf',12,muted)}
 ${airTemps(0,21,203,r,17)}
 ${mid(101,20,'ΔT '+n(r.delta)+' K',13,white,600,'stroke="none"')}
 ${path('M0 32H203',edge)}
 ${textAt(0,53,model.powerLabel,14,muted)}${end(203,53,n(r.power,0)+' W',16,r.run?tone:muted,650)}
 ${textAt(0,78,'Lüfter',14,muted)}${end(203,78,r.fan+' · '+n(r.flow,0)+' m³/h',14,white,550)}`)}
 ${solo?path('M23 219H407',edge)+g(38,262,1,textAt(0,0,'Ansaug',15,muted)+end(350,0,'Auswurf',15,muted)+airTemps(0,48,350,r,33)+mid(175,46,'ΔT '+n(r.delta)+' K',20,tone,600)):''}
 `),r.name);
}
function aLarge(m){
 const solo=m.visible.length===1;
 return frame(800,400,`
 ${halo(155,205,269,187,'halo')}${rect(0,75,325,209,0,url('dots'))}${breeze(-46,174,1.21)}
 ${emblem(21,22,44)}${label(76,34,'MITSUBISHI HEAVY',10.6)}${textAt(75,62,m.title||'Multisplit EG',25,white,660,'letter-spacing="-.7"')}
 ${chip(278,48,m.state,.95)}
 ${m.visible.map((r,i)=>{
 const t=i?1:-1;
 return seq(2,j=>{
 const x=302+(i?1-j:j)*11, y=195+i*36+j*10, endY=109+i*186+j*10;
 return line(`M234 ${y}H${x-15}q15 0 15 ${15*t} V${endY-15*t}q0 ${15*t} 15 ${15*t}H352`,r.run,j===1);
 })
 }).join('')}
 ${stand(146,267,255)}
 ${target(-1,'',outdoor(23,95,246)+textAt(28,303,m.outModel,14,muted,600)+icon('temp',155,298,18)+end(275,303,'Außen '+n(m.ambient)+' °C',15,white,550),'Außengerät')}
 ${path('M23 320H312',edge)}${metrics(14,336,306,m)}
 ${m.visible.map((r,i)=>roomA(r,19+186*i,solo,m)).join('')}
 `,m.css);
}
function aSmall(m){
 const solo=m.visible.length===1;
 return frame(420,232,`
 ${halo(80,98,133,117)}${rect(0,24,164,119,1,url('dots'))}
 ${textAt(15,26,m.title||'Multisplit EG',16,white,650)}${stateDot(17,45,m.state,12)}
 ${end(143,45,n(m.ambient)+'°',13,white,600)}
 ${m.visible.map((r,i)=>{
 const y=solo?68:61+i*110,t=i?1:-1;
 return line(`M132 ${96+i*15}H151Q164 ${96+i*15} 164 ${96+i*15+t*11}V${y-t*9}Q164 ${y} 174 ${y}H197`,r.run)
 }).join('')}
 ${stand(78,141,121)}
 ${target(-1,'',outdoor(16,54,126),'Außengerät')}
 ${[['Strom',n(m.watts,0)+' W',white], [m.powerLabel,n(m.total,0)+' W',m.total?tone:muted],['COP',n(m.cop,2),mint]].map(([k,v,c],i)=>textAt(16,169+i*23,k,13,muted)+end(141,169+i*23,v,15,c,650)).join('')}
 ${m.visible.map((r,i)=>target(r.id,r.css,g(181,(solo?14:9)+i*109,1,`
 ${rect(0,0,230,solo?204:104,14,url('panel'),'stroke="var(--hue)" stroke-opacity=".32"')}
 ${textAt(12,23,r.name,r.name.length>10?14:15,white,650)}${end(217,23,r.status,12,tone,650)}
 ${indoor(11,32,104)}
 ${solo?path('M13 109H215',edge)+textAt(13,132,'Ansaug',12,muted)+end(217,132,'Auswurf',12,muted)+airTemps(13,153,204,r,15)+mid(115,152,'ΔT '+n(r.delta)+' K',12.5)+icon('air',24,180,18,blue)+end(217,185,r.fan+' · '+n(r.flow,0)+' m³/h',14):''}
 ${end(217,53,roomT(r.temp),23,white,620,'letter-spacing="-.5"')}${end(217,72,setT(r),12.7,muted)}${end(217,93,n(r.power,0)+' W',13.5,r.run?tone:muted,650)}
 `),r.name)).join('')}`,m.css);
}
