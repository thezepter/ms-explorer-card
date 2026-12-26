const halo=(x,y,w,h,kind='halo',extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${url(kind)}" ${extra}/>`;
function outdoor(x,y,w,cut=false){
 const extra=cut?use('compressor')+`<g class="powered">
 ${rect(228,79,103,145,3,'var(--hue)','opacity=".11"')}
 ${path('M281 124V102Q281 95 290 95H307Q318 95 318 107V188Q318 197 327 197H337','var(--hue)',8,'filter="url(#ms-blur)"')}
 ${path('M281 124V102Q281 95 290 95H307Q318 95 318 107V188Q318 197 327 197H337','#fff4d8',3,'class="pulse"')}
 ${dot(318,157,24,'url(#ms-glow)','class="breathe"')}${dot(239,68,4,'#47ffbc','filter="url(#ms-blur)"')}${dot(239,68,2,'#cdffde')}
 </g>`:'';
 return g(x,y,w/400,`
 ${halo(184,265,215,22,'shade')}
 <g transform="matrix(1 .068 0 1 0 0)">
 ${use('chassis')}${use('plate')}${extra}
 <path d="${rim}" fill="url(#ms-well)"/>
 <g clip-path="url(#ms-grill)">
 ${rect(14,32,204,196,2,url('fins'),'opacity=".44"')}${dot(116,130,97,'#061322','opacity=".79"')}
 ${g(116,130,1,`<g class="rotor">${use('wheel')}</g>`)}
 </g>
 ${use('guard')}
 <g class="frost" clip-path="url(#ms-grill)">
 ${rect(12,30,205,202,0,url('mist'))}
 ${seq(64,i=>dot(13+(i*127)%202,38+(i*i*3.13)%186,1+i%4,'#d7f6ff','opacity=".8"'))}
 ${seq(7,i=>`<g class="droplet" style="animation-delay:-${i*.52}s" transform="translate(${42+i*25} 108)"><path fill="url(#ms-mist)" d="M0 -9Q8 2 0 3Q-7 2 0 -9"/>${dot(0,0,1.3,'white')}</g>`)}
 </g>
 </g>`);
}
function streams(){
 return `<g class="air">
 <path d="M26 112H331C353 171 281 194 375 240H-26Q38 187 26 112" fill="var(--jets)"/>
 ${seq(19,i=>{
 const x=34+i*16.1, a=(i-9)/9;
 const d=`M${x} 111 C${x+a*9} 163 ${x-16+a*32} 184 ${x+10+a*62} 239`;
 return path(d,'var(--jets)',1.9+(i%3)*1.3)+path(d,'var(--spark)',i%4?1.7:3,`pathLength="100" class="wind" style="animation-delay:-${(i*.737)%2.1}s"`);
 })}
 <ellipse cx="176" cy="117" rx="162" ry="14" fill="var(--hue)" opacity=".37" filter="url(#ms-blur)"/>
 </g>`
}
function indoor(x,y,w,cut=false){
 return g(x,y,w/360,`${halo(179,113,196,27,'shade')}
 ${use('inBase')}
 <g class="flap">${use('flap')}</g>
 ${streams()}
 <g class="lid">${use('lid')}${cut?`${use('coil')}<g class="powered">${rect(111,19,222,51,3,'var(--hue)','opacity=".3"')}${seq(4,i=>path('M122 '+(24+12*i)+'h196','var(--spark)',2,`class="pulse" style="animation-delay:-${i/3}s"`))}</g>`:''}
 ${dot(317,86,2,'#415365')}${dot(325,86,2,'#415365')}
 <g class="powered">${dot(317,86,8,'#00ffab','filter="url(#ms-blur)"')}${dot(317,86,2.7,'#e0ffdf')}</g>
 </g>`);
}
function line(d,active,reverse=false){
 const color=active?reverse?'#43d9ff':'var(--hue)':'#49607a';
 return `<g>${path(d,'#060e1a',7)}${path(d,'#32455a',5)}
 ${active?path(d,color,6,'opacity=".65" filter="url(#ms-blur)"'):''}
 ${path(d,color,3)}
 ${active?path(d,'#fff',1.8,`class="pulse${reverse?' return':''}"`):''}</g>`;
}
function stand(x,y,w){
 return g(x,y,w/240,`${halo(0,0,157,20)}${[1,.86,.67].map((k,i)=>`<ellipse rx="${117*k}" ry="${13*k}" fill="none" stroke="#44dfff" stroke-width="${i===1?1.5:.7}" opacity="${[.34,.66,.29][i]}"/>`).join('')}`);
}
function breeze(x,y,k=1){
 return g(x,y,k,`<g class="powered">${seq(9,i=>{
 const d=`M0 ${i*10} C69 ${i*12+15} 79 ${i*8-33} 177 ${i*7-18}`;
 return path(d,'#6beeff',1,'opacity=".29"')+path(d,'#a5efff',1.5,`class="wind" pathLength="100" style="animation-delay:-${i*.31}s"`);
 })}</g>`)
}
