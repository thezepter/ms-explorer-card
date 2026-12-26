const motifs={
 office:['Büro','rooms',1,'office'],kitchen:['Wohnküche','rooms',2,'kitchen'],
 bedroom:['Schlafzimmer','extra',0,'bed'],living:['Wohnzimmer','extra',1,'sofa'],
 dining:['Esszimmer','extra',2,'kitchen'],bath:['Badezimmer','fun',0,'bath'],cinema:['Kino & Gaming','fun',1,'game']
};
Object.assign(icons,{
 bed:'M2 5v15m20 0v-7q0-3-3-3H9v6M2 16h20M6 9a2 2 0 1 1 0 4 2 2 0 1 1 0-4',
 sofa:'M5 10V7q0-3 3-3h8q3 0 3 3v3M5 19v2m14-2v2M6 14v-2a2 2 0 1 0-4 0v4q0 3 3 3h14q3 0 3-3v-4a2 2 0 1 0-4 0v2Z',
 bath:'M2 12h20m-18 0v3q0 4 4 4h8q4 0 4-4v-3M5 12V5a2 2 0 0 1 4 0m-1 1h3M7 19v2m10-2v2',
 game:'M8 6h8q4 0 5 5l1 5q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-5q1-5 5-5ZM6 11h4m-2-2v4m8-3h.1m2 2h.1'
});
const chooseMotif=(v,i)=>Object.hasOwn(motifs,v)?v:Object.keys(motifs)[i%7];
function acceptedImage(v){
 if(typeof v!=='string')return '';
 const s=v.trim();
 return /^(?:\/(?![\/\\])|https?:\/\/|blob:|data:image\/(?:png|jpeg|webp|gif|avif);base64,)/i.test(s)&&!/[\u0000-\u001F]/.test(s)?s:'';
}
function picture(r){
 const [,sheet,index]=motifs[chooseMotif(r.motif,r.id)];
 const own=acceptedImage(r.image);
 return `<use href="#ms-${sheet}" x="${-100*index}"/>`+(own?`<image href="${escapeText(own)}" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>`:'');
}
function roomScene(r,w,h){
 return `<svg width="${w}" height="${h}" overflow="hidden" viewBox="0 0 100 100" preserveAspectRatio="none">
 ${picture(r)}
 ${rect(0,0,100,100,0,url('shadowTop'))}
 ${rect(0,0,100,100,0,url('shadowBottom'))}
 </svg>`;
}
const thumb=r=>`<svg width="54" height="54" aria-hidden="true" viewBox="0 0 100 100" style="overflow:hidden;border-radius:9px">${picture(r)}</svg>`;
function pictureGrid(active){
 return Object.entries(motifs).map(([v,[label]])=>`<button class="motif" type="button" aria-pressed="${v===active}" data-motif="${v}">${thumb({motif:v})}<span>${label}</span></button>`).join('');
}
function extendedFlow(m,small){
 const h=small?232:400,outer=small?165:290,step=small?148:262,w=outer+m.rooms.length*step+10;
 const outlet=small?86:151,base=h-(small?8:11),cx=small?79:140;
 const running=m.rooms.some(r=>r.run);
 const rail=small?154:274;
 return frame(w,h,`
 ${halo(cx,h*.42,outer*.84,h*.45)}${rect(0,33,outer-6,h*.59,0,url('dots'))}
 ${line(`M${rail-40} ${outlet}H${rail-10}q10 0 10 10V${base-9}q0 9 9 9H${w-step/2-10}`,running)}
 ${m.rooms.map((r,i)=>{
 const x=outer+i*step,midX=x+step/2;
 return line(`M${midX} ${base}v-18`,r.run)+dot(midX,base,3.8,r.run?tone:edge)+
 target(r.id,r.css,g(x+4,10,1,
 rect(0,0,step-8,h-(small?27:33),small?14:19,url('panel'),'stroke="var(--hue)" stroke-opacity=".35"')+
 (small?
 mid(70,23,r.name,14.4,white,650)+indoor(14,39,112)+mid(70,123,roomT(r.temp),22,white,620)+mid(70,144,setT(r),13,muted)+mid(70,168,r.status,13,tone,600)+mid(70,190,n(r.power,0)+' W',14,tone,650):
 textAt(17,34,r.name,19,white,650)+end(236,33,r.status,14,tone,650)+textAt(17,54,r.model,13,muted)+
 indoor(31,72,194)+textAt(18,225,roomT(r.temp,true),30,white,640)+end(235,224,setT(r),16,muted)+path('M18 238H235',edge)+
 airTemps(18,266,217,r,17)+mid(126,265,'ΔT '+n(r.delta)+' K',13)+
 textAt(18,302,m.powerLabel,15,muted)+end(235,302,n(r.power,0)+' W',17,tone,650)+textAt(18,338,'Lüfter',14,muted)+end(235,338,r.fan+' · '+n(r.flow,0)+' m³/h',14,white,550))
 ),r.name);
 }).join('')}
 ${target(-1,m.css,small?
 textAt(14,26,m.title||'Multisplit EG',16,white,650)+stateDot(17,46,m.state,12)+end(144,46,n(m.ambient)+'°',13,white,600)+stand(76,136,121)+outdoor(16,54,119)+
 [['Strom',n(m.watts,0)+' W',white],[m.powerLabel,n(m.total,0)+' W',tone],['COP',n(m.cop,2),mint]].map(([k,v,c],i)=>textAt(16,161+i*23,k,13,muted)+end(141,161+i*23,v,15,c,650)).join(''):
 emblem(20,19,40)+textAt(67,50,m.title||'Multisplit EG',23,white,650)+chip(137,84,m.state,.95)+stand(133,275,241)+outdoor(18,114,232)+textAt(22,308,m.outModel,14,muted,600)+end(251,308,'Außen '+n(m.ambient)+'°',15)+path('M21 321H252',edge)+metrics(6,337,257,m,true),'Außengerät')}
 `,m.css);
}
const renderers=[
 ['Wärmefluss',m=>m.rooms.length>2?extendedFlow(m,false):aLarge(m),m=>m.rooms.length>2?extendedFlow(m,true):aSmall(m)],
 ['Raumansicht',m=>architecture(m,false),m=>architecture(m,true)]
];
function adaptSize(host,small){
 const svg=host.querySelector('svg.tile');if(!svg)return;
 const {width:w,height:h}=svg.viewBox.baseVal,base=small?420:800;
 const r=h===400?26:19;
 svg.style.borderRadius=(100*r/w)+'% / '+(100*r/h)+'%';
 svg.style.minWidth=w>base?Math.round(w*(small?.86:.8))+'px':'';
 host.style.setProperty('--tile-width',w+'px');
}
