const fs=require('fs'),path=require('path');
const src=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8');
const js=['characters.js','sim.js','aidata.js','ai.js','audio.js','render.js','input.js','main.js'].map(f=>'// ---- '+f+' ----\n'+src(f).replace(/^if\(typeof module.*$/m,'')).join('\n');
const ver=(src('main.js').match(/VERSION='([^']+)'/)||[])[1];
const out=src('shell.html').replace('__SCRIPTS__',()=>js).replace('__VERSION__',ver);

fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('built',out.length,'bytes');
