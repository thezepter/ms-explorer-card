const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const out=(name,s)=>fs.writeFileSync(path.join(__dirname,'..',name),s);
let lib=['geraete','bewegung','ansichten','wetter','raeume','raumansicht','gemeinsam'].map(n=>read(n+'.js')).join('\n');
for(const [key,file] of Object.entries({ROOMS:'Raumkulisse',EXTRA:'Weitere-Raeume',FUN:'Bad-Kino',WALL:'Kino-Wandverlauf',SUMMER:'Sommer'}))
 lib=lib.replace(key+'_IMAGE',fs.readFileSync(path.join(__dirname,file+'.webp')).toString('base64'));
const css=read('stil.css'),wx=read('wetter.css');
const wrap=code=>{new Function(code);return '/* Multisplit Explorer v1.0.0 · https://github.com/thezepter/ms-explorer-card */\n(()=>{\n'+code+'\n})();'};
const page=read('vorschau.html').replace('/*STYLE*/',()=>css+wx+read('menue.css')).replace('/*CODE*/',()=>wrap(lib+read('demowetter.js')));
out('Designvorschlaege.html',page);
if(fs.existsSync(path.join(__dirname,'ha.js'))){
 const inner=css.slice(css.indexOf('#ms-demo .heat{'))+wx;
 out('ms-explorer-card.js',wrap(lib+read('ha.js').replace('/*CARD-CSS*/',()=>inner)));
}
