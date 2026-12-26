function interior(m,r,x,w,h,small){
 const s=small?.53:1, cw=w/s, ch=h/s;
 const deviceIcon=motifs[chooseMotif(r.motif,r.id)][3];
 const length=r.name.replace(/&(?:amp|lt|gt|quot|#39);/g,'x').length;
 const font=small?Math.min(24,213/Math.max(1,length)):Math.min(20,216/Math.max(1,length));
 return target(r.id,r.css,g(x,0,s,`
 ${roomScene(r,cw,ch)}
 ${halo(cw/2,112,159,165,'glow','class="roomLight"')}
 ${halo(cw/2,102,159,154,'halo','class="coolLight"')}
 ${small?'':icon(deviceIcon,28,31,20,muted)}
 ${textAt(small?16:47,38,r.name,font,white,650)}
 ${end(cw-19,37,r.status,small?(r.status.length>6?19:21):15,tone,650)}
 ${indoor(cw/2-79,small?53:57,158)}
 ${path(`M0 0V${small?437:400}`,'#53677b',1.7,'opacity=".55"')}
 ${path(`M0 45V${ch-1}`,'#050813',4,'opacity=".6"')}
 ${small?
   mid(cw/2,316,roomT(r.temp),40,white,620)+mid(cw/2,353,setT(r),25,muted)+mid(cw/2,401,n(r.power,0)+' W',29,r.run?tone:muted,650):
   textAt(20,295,roomT(r.temp,true),34,white,620,'letter-spacing="-1"')+end(cw-19,292,setT(r),16,muted,550)+
   textAt(21,323,r.model,13,muted,550)+end(cw-20,323,n(r.power,0)+' W',17,r.run?tone:muted,650)+
   path('M20 336H'+(cw-20),edge)+airTemps(21,357,131,r,15)+end(cw-20,357,'ΔT '+n(r.delta)+' K',14,white,550)+
   icon('air',30,376,17,blue)+textAt(48,381,r.fan+' · '+n(r.flow,0)+' m³/h',14,muted,550)}
 `),r.name);
}
function architecture(m,small){
 const cols=m.rooms.length+1,w=(small?420:800)*Math.max(cols,3)/3,h=small?232:400;
 const cw=w/cols,sk=small?.53:1,base=cw/sk,cx=base/2;
 return frame(w,h,`
 ${rect(0,0,w,h,0,url('night'))}
 ${target(-1,m.css,g(0,0,sk,`
 ${outdoorScene(m,base,small)}
 ${small?
 [['Strom',n(m.watts,0)+' W',white],[m.powerLabel,n(m.total,0)+' W',m.total?tone:muted],['COP',n(m.cop,2),mint]].map(([k,v,c],i)=>textAt(21,310+46*i,k,23,muted)+end(base-21,310+46*i,v,27,c,620)).join(''):
 textAt(20,292,'Außengerät',19,white,650)+end(base-20,292,m.outModel,13,muted,550)+
 [['Strom',n(m.watts,0)+' W',white,'bolt'],[m.powerLabel,n(m.total,0)+' W',m.total?tone:muted,m.cool?'snow':'heat'],['COP',n(m.cop,2),mint,'gauge']].map(([k,v,c,id],i)=>icon(id,29,318+i*28,18,i?c:blue)+textAt(47,323+i*28,k,15,muted,550)+end(base-21,324+i*28,v,19,c,650)).join('')}
 `),'Außengerät · '+escapeText(m.weather.label))}
 ${m.rooms.map((r,i)=>interior(m,r,(i+1)*cw,cw,266*sk,small)).join('')}`,m.css+' architecture');
}
