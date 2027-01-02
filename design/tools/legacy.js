// Rewrites the screen's code so old car-panel web engines (Chrome 61+) can run it. Run after home6.js.
const fs=require('fs'),path=require('path'),es=require('esbuild');
const P=path.join(__dirname,'..','prototype'),T={target:'chrome61',loader:'js',charset:'utf8'};
for(const f of ['glass.js','run.js','car3d.js']){const p=path.join(P,f);fs.writeFileSync(p,es.transformSync(fs.readFileSync(p,'utf8'),T).code)}
const C={target:'chrome61',loader:'css',charset:'utf8'};
for(const f of ['proto.css','ios.css']){const p=path.join(P,f);if(fs.existsSync(p))fs.writeFileSync(p,es.transformSync(fs.readFileSync(p,'utf8'),C).code)}
const h=path.join(P,'index.html');let s=fs.readFileSync(h,'utf8');
s=s.replace(/(<script[^>]*data-dc-script[^>]*>)([\s\S]*?)(<\/script>)/,(m,a,b,c)=>a+es.transformSync(b,T).code.replace(/<\/script/gi,'<\\/script')+c);
s=s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g,(m,a,b,c)=>a+es.transformSync(b,C).code+c);
const v=(s.match(/glass\.js\?v=([a-z0-9]+)/)||[])[1];if(v)fs.writeFileSync(path.join(P,'build.json'),JSON.stringify({v:v}));
fs.writeFileSync(h,s);console.log('legacy ok');
