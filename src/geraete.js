// Alle Geräte teilen sich die gleichen Schichten. Bewegte Teile bleiben beim Umschalten im DOM.
const seq = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const g = (x,y,k,inner,c='') => `<g transform="translate(${x} ${y}) scale(${k})" class="${c}">${inner}</g>`;
const use=(id,x=0,y=0,k=1)=>`<use href="#ms-${id}" transform="translate(${x} ${y}) scale(${k})"/>`;
const path=(d,stroke,w=1,extra='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const rect=(x,y,w,h,r,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const dot=(x,y,r,f,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const url=id=>'url(#ms-'+id+')';
function paint(id,colors,dir='v'){
  const radial=dir==='r', tag=radial?'radialGradient':'linearGradient';
  return `<${tag} id="ms-${id}" ${dir==='v'?'x2="0" y2="1"':dir==='d'?'x2="1" y2="1"':''}>
   ${colors.split(' ').map((s,i,a)=>{const [col,alpha=1]=s.split('/');return `<stop offset="${i/(a.length-1)}" stop-color="${col}" stop-opacity="${alpha}"/>`}).join('')}</${tag}>`;
}
const tubing=(d,w=6)=>path(d,'#130e10',w+2)+path(d,'#824025',w)+path(d,'#ef9352',w*.63)+path(d,'#ffdea4',w*.25,'transform="translate(-.6 -.7)"');
const screw=(x,y,k=1)=>use('screw',x,y,k);
const rim='M18 45Q18 32 32 32H120C184 32 214 74 214 128V215Q214 227 201 227H110C53 227 18 190 18 132Z';
function commonParts(){
return `<defs>
${paint('body','#98a9bd #f7fbff #e4ecf7 #c1ccda #e1e9f4','d')}
${paint('cover','#aabbd0 #f7fbff #ffffff #f1f6fc #e3ecf7 #c2d0e0')}
${paint('side','#536478 #b7c8db #9aaec3 #66788c','h')}
${paint('satin','#b3c9de #ffffff #b5c7d9 #708397')}
${paint('al','#667a8e #d8e9f5 #8698af #465971 #93a6b8','h')}
${paint('iron','#0b1621 #6e899e #334555 #101b26 #050c12 #384f64','h')}
${paint('copper','#5e2a19 #f79651 #fff1c6 #d2602d #7e3319','h')}
${paint('blade','#9db2c5 #536f8c #1c344b #112437 #4a6780','d')}
${paint('cap','#fff #e7eef9 #b5c4d2 #8d9eb4','d')}
${paint('well','#213955 #0a1623 #07101a #1f344b','r')}
${paint('shade','#000/0.93 #040b13/0.58 #07111a/0','r')}
${paint('halo','#33c5ff/0.4 #159de5/0.18 #178cd7/0','r')}
${paint('glow','#fffbd6 #ffc35d/0.68 #ff7026/0.32 #ff6320/0','r')}
${paint('aqua','#e1ffff #62eeff/0.7 #16bfff/0.36 #28c7ff/0','r')}
${paint('mist','#e9fcff/0.87 #d2eaff/0.28 #86dcff/0')}
${paint('ray','#fff/0 #fff/0.65 #fff/0','h')}
${paint('steel','#72869c #f3fbff #8295a9 #c7d7e3','d')}
${paint('jets','#ffb04e/0.68 #ff822e/0.29 #ff6d33/0.07 #ff6000/0')}
${paint('icejets','#65f4ff/0.72 #29c8ff/0.32 #1ca9ff/0.09 #1da2ff/0')}
${paint('rib','#152a40 #6397b6 #142b3c','h')}
${paint('badge','#55e4ff #4389ff','d')}
<pattern id="ms-dots" width="12" height="12" patternUnits="userSpaceOnUse">${dot(3,3,1,'#5097be','opacity=".26"')}</pattern>
<pattern id="ms-fins" width="3.2" height="5" patternUnits="userSpaceOnUse">${rect(0,0,3.2,5,0,url('rib'))}</pattern>
<filter id="ms-blur" x="-80%" y="-80%" height="260%" width="260%"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath id="ms-grill"><path d="${rim}"/></clipPath>
<g id="ms-screw">${dot(0,.8,2.4,'#fff')}${dot(0,0,2.3,'#788491')}${dot(-.3,-.4,1.8,url('steel'))}${path('M-1 0H1M0 -1V1','#3d5064',.8)}</g>
<g id="ms-diamonds" fill="#df2839"><path d="M0 -13l5 8 -5 8 -5 -8ZM0 3h10l5 8H5ZM0 3h-10l-5 8h10Z"/></g>
<g id="ms-brand" text-anchor="middle" fill="#232e39" font-family="Arial,sans-serif" font-weight="900">
${use('diamonds',0,-11,1.16)}
<text y="10" font-size="9.4" textLength="69" lengthAdjust="spacingAndGlyphs">MITSUBISHI</text>
<text y="16.5" font-size="5.8" textLength="68" lengthAdjust="spacingAndGlyphs">HEAVY INDUSTRIES</text></g>
<g id="ms-plate">
 ${rect(9,8,340,235,8,url('body'),'stroke="#73879a" stroke-width="2"')}
 ${rect(11,10,336,231,7,'none','stroke="#fff" opacity=".8"')}
 ${path('M11 21H348','#60768a',1.5)}${path('M11 22H348','white')}
 ${path('M221 26V230M337 24V234','#6c829c',1,'opacity=".36"')}
 ${[45,66,169,186,223].map(y=>path('M233 '+y+'h92','#728399',1.4,'opacity=".46"')+path('M233 '+(y+1.4)+'h92','#fff',1.4,'opacity=".85"')).join('')}
 ${use('brand',279,132,1.12)}
 <text x="279" y="89" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="12" fill="#cd2443" font-style="italic">INVERTER</text>
 ${rect(310,173,14,8,1,'#4797ba')}<text font-family="Arial" font-weight="700" fill="#fff" x="311.8" y="179.5" font-size="6">R32</text>
 ${screw(226,157)}${screw(217,235)}${screw(35,235)}${screw(209,15)}
</g>
<g id="ms-chassis">
 <path fill="url(#ms-side)" d="M341 11l22 -10q5 -1 5 5v221l-24 15z" stroke="#3b536b"/>
 <path fill="url(#ms-cover)" d="M10 11L30 0H362L347 12Z"/>
 ${seq(3,i=>path('M'+(45-3*i)+' '+(2+i*3)+'h277','#94a7ba',.9))}
 ${path('M349 22l18 -8M354 33l9 -5v179l-10 5','#354e6c')}
 <path fill="url(#ms-side)" stroke="#596b7d" d="M352 51l14 -9 14 6 3 6v32l-13 9v9l23 7v88l-17 13 -24 7z"/>
 <path fill="url(#ms-cap)" d="M352 51l14 -9 14 6 -16 8zM352 106l16 -5 24 10 -15 7z"/>
 <path fill="url(#ms-body)" d="M352 51l12 5v38l-12 5zM352 106l25 12v93l-25 8z"/>
 ${path('M379 124V199M367 57V83','#597286',2)}
 ${[49,277].map(x=>g(x,237,1,`<path d="M0 0h26v12l-6 7H-8v-3L0 9Z" fill="url(#ms-iron)"/><path d="M0 9h26l-7 6H-8Z" fill="url(#ms-steel)"/>${dot(9,12,2.7,'#324456')}`)).join('')}
</g>
<g id="ms-wheel">
 ${seq(3,i=>`<g transform="rotate(${i*120})"><path d="M-15 -13C-42 -60 -19 -90 10 -91Q57 -90 81 -42C84 -28 38 -34 17 2Z" fill="url(#ms-blade)" stroke="#8ca7c4" stroke-width="1.25"/>${path('M-9 -18Q-28 -75 18 -89M20 -8Q48 -36 79 -38','#bbd4e4',1.5,'opacity=".5"')}</g>`)}
 ${dot(0,0,30,url('iron'))}
</g>
<g id="ms-guard">
 ${path(rim,'#091625',12,'opacity=".32" transform="translate(2 2)"')}
 ${path(rim,url('steel'),10)}${path(rim,'#f1f6fe',3)}
 <g clip-path="url(#ms-grill)">
 ${seq(15,i=>dot(116,130,30+i*6.7,'none',`stroke="#b8c5d0" stroke-width="${i%4?1:1.75}" opacity=".79"`))}
 ${g(116,130,1,seq(44,i=>path('M0 -24V-145','#cad5de',i%4?1.05:2,`opacity=".78" transform="rotate(${i*360/44})"`)))}
 </g>
 ${dot(116,130,28,'#384b5c')}${dot(116,129,27,url('steel'))}${dot(116,129,24.5,url('cap'),'stroke="#fff"')}
</g>
<g id="ms-compressor">
 ${rect(223,27,116,208,4,'#0a1422','stroke="url(#ms-steel)" stroke-width="4"')}
 ${rect(228,32,104,197,1,url('fins'))}
 ${rect(231,35,99,39,2,'#163e4d','stroke="#548e8a"')}
 ${seq(8,i=>rect(235+i*11,39,7,10,1,url('al'))+rect(235+i*11,54,6,9,1,url('iron'))+dot(238+i*11,69,1.1,'#b3ffa0'))}
 ${path('M236 40C203 70 282 76 286 100M250 45C274 57 341 42 326 74','#d05526',2)}
 ${rect(226,76,108,5,1,url('satin'))}
 ${tubing('M331 111V92Q331 85 323 85H244Q234 85 234 95V177')}
 ${rect(238,110,23,89,10,url('al'),'stroke="#08131c" stroke-width="2"')}
 ${rect(251,127,59,95,16,url('iron'),'stroke="#01060a" stroke-width="3"')}
 <ellipse cx="280" cy="130" rx="28" ry="9" fill="url(#ms-al)" stroke="#080f18"/>
 ${[139,146,201,211].map(y=>path('M252 '+y+'q25 6 56 0','#9ab0bb',2)).join('')}
 ${rect(269,154,21,24,1,'#ccd5d3')}
 ${seq(5,i=>path('M272 '+(158+i*3)+'h15','#344351',1))}
 ${tubing('M281 124V102Q281 95 290 95H307Q318 95 318 107V188Q318 197 327 197H337',8)}
 ${tubing('M250 113V101Q250 92 259 92T268 101V126',5)}
 ${tubing('M229 209H242V135Q242 123 231 123H225',6)}
 ${rect(225,220,110,10,1,url('al'))}
 ${[101,148,174].map(y=>rect(313,y,10,8,1,url('al'))).join('')}
 ${screw(229,225)}${screw(330,225)}
</g>
<g id="ms-inBase">
 ${rect(6,5,349,112,19,url('side'),'stroke="#576b82" stroke-width="1.5"')}
 <path d="M4 23 Q3 2 32 2H328Q355 2 355 24V101Q355 118 336 119H24Q4 117 4 98Z" fill="url(#ms-cover)"/>
 ${seq(3,i=>path(`M23 ${3+i*2.7}h313`,'#8a9cac',1))}
 ${rect(18,77,322,39,6,url('well'))}
 ${rect(29,78,300,30,4,'#050b10')}
 ${seq(23,i=>path(`M${35+i*13} 88l-3 17`,'#788796',2))}
 ${path('M21 100H338','#516378',4)}${path('M21 98H338','#acbccc',1.3)}
 ${rect(38,109,282,3,1,'#a4b7cd')}
</g>
<g id="ms-lid">
 ${rect(3,7,352,93,15,'#14283d','opacity=".6"')}
 ${rect(2,5,351,92,16,url('body'),'stroke="#a5b7ca"')}
 ${rect(3,5,349,91,16,url('cover'),'stroke="#fcfeff" stroke-width="1.5"')}
 ${path('M6 80Q6 93 23 93H334Q350 93 350 79','#fff',1,'opacity=".8"')}
 ${use('diamonds',21,85,.33)}
 <text x="28" y="85" fill="#444d59" font-size="4.3" font-weight="900" font-family="Arial">MITSUBISHI</text>
 <text x="28" y="89" fill="#444d59" font-size="3.3" font-family="Arial">HEAVY INDUSTRIES</text>
 <text x="273" y="90" fill="#617082" font-size="5.2" font-family="Arial" font-weight="bold" font-style="italic">INVERTER</text>
 ${rect(310,83,20,7,2,'#647586')}
</g>
<g id="ms-flap">
 <path d="M13 95Q176 93 345 95L342 110Q340 118 327 118H32Q17 118 15 111Z" fill="url(#ms-satin)" stroke="#b1c2d4"/>
 ${path('M18 99H340','#fff',2)}
 ${path('M21 113Q173 115 336 113','#9faec0',1.4)}
</g>
<g id="ms-coil">
 ${rect(107,14,232,61,9,'#122232','stroke="url(#ms-steel)" stroke-width="3"')}
 ${rect(112,19,220,50,4,url('fins'))}
 ${seq(4,i=>tubing(`M126 ${24+12*i}h191q10 0 10 5t-10 5H126q-10 0-10-5t10-5`,3.7))}
 ${seq(25,i=>path(`M${140+i*7} 19v51`,'#dfecfc',1.5,'opacity=".48"'))}
 ${rect(128,18,6,53,2,url('al'))}${rect(309,18,6,53,2,url('al'))}
</g>
</defs>`;
}
