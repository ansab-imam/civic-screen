const fs=require('fs');let s=fs.readFileSync('home5.js','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw Error('missing '+a);s=s.split(a).join(b)};
// squarer bar and cards (icons and phone keep their shape)
rep("+glass(16,16,152,150,30,","+glass(16,16,208,204,14,");rep("+glass(16,426,992,112,38,","+glass(16,472,992,112,14,");
rep("src=src.slice(0,src.indexOf('const V=['));","src=src.slice(0,src.indexOf('const V=['));src=src.replace(/border-radius: (16|17|18|20|22|24|26|28|30|32|34|36|40)px/g,(m,n)=>+n<=18?m:'border-radius: '+(+n<24?10:14)+'px');");
rep("const V=[[","const V0=[[");
// new icon set, and Maps is now Navigation
for(const n of ['icMaps','icPhone','icOff','icI','icMusic'])rep('const '+n+'=','const old_'+n+'=');
rep("const bt=(lab","const {icMaps,icPhone,icOff,icI,icMusic}=require('./icons6.js')(sq);\nconst tri=(a,b,h)=>{const r=1.1;return 'M'+a+' '+(12-h+r)+'C'+a+' '+(12-h-.5)+' '+(a+1.2)+' '+(12-h-.9)+' '+(a+2.1)+' '+(12-h-.2)+'L'+(b-.7)+' 10.9C'+(b+.3)+' 11.5 '+(b+.3)+' 12.5 '+(b-.7)+' 13.1L'+(a+2.1)+' '+(12+h+.2)+'C'+(a+1.2)+' '+(12+h+.9)+' '+a+' '+(12+h+.5)+' '+a+' '+(12+h-r)+'Z'};\nconst flip=d=>{let i=0;return d.replace(/-?[0-9.]+/g,n=>i++%2?n:String(+(24-n).toFixed(2)))};\nconst nx=tri(1.5,12,6)+tri(12,22.5,6);Object.assign(G,{play:['f',tri(5.5,20.5,8.5)],next:['f',nx],prev:['f',flip(nx)],pause:['f','M7.2 3.5h1.6a1.7 1.7 0 0 1 1.700 1.700v13.600a1.700 1.700 0 0 1-1.700 1.700H7.200a1.700 1.700 0 0 1-1.700-1.700V5.200a1.700 1.700 0 0 1 1.700-1.700ZM15.200 3.500h1.600a1.700 1.700 0 0 1 1.700 1.700v13.600a1.700 1.700 0 0 1-1.700 1.700h-1.600a1.700 1.700 0 0 1-1.700-1.700V5.200a1.700 1.700 0 0 1 1.700-1.700Z']});\nconst bt=(lab");
rep("dock('Open maps','openMaps',icMaps(60),'Maps')","dock('Open navigation','openMaps',icMaps(64),'Navigation')");rep("icI(60)","icI(64)");rep("icPhone(60)","icPhone(64)");rep("icOff(60)","icOff(64)");rep("icMusic(66)","icMusic(68)");

s=s.replace("for(const[f,t,w,a]of V){","const V=V0;for(const[f,t,w,a]of V){");
// never rewrite the board layout file: the live one holds the user's edits
const i=s.indexOf("const ix=JSON.parse"),j=s.indexOf("\n`;",i);s=s.slice(0,i)+`
// ---------- browser prototype ----------
fs.mkdirSync('prototype/assets',{recursive:true});
for(const f of ['r-bg-day.jpg','r-bg-night.jpg','r-blur-day.jpg','r-blur-night.jpg','r-car-day.webp','r-car-night.webp','m3-day.svg','m3-night.svg','m3-sat.svg'])fs.copyFileSync('assets/'+f,'prototype/assets/'+f);
let h=fin(mk('Civic screen','x',['sleep','auto'],x=>'assets/'+x+'.'+(EXT[x]||'svg'),1));
h=h.replace('<script src="./../shim.js"></script>','<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="proto.css"><script src="run.js"></script>');
h=h.replace("isGreet: is('greet')","pic: !window.live3d, isGreet: is('greet')");
const ca=h.indexOf('<button type="button" aria-label="Your Civic.'),cz=h.indexOf('</button>',ca)+9;
h=h.slice(0,ca)+'<sc-if value="{{ pic }}">'+h.slice(ca,cz)+'</sc-if>'+h.slice(cz);
h=h.replace('<x-dc>','<div id="room"><div id="bezel"><div id="panel"><x-dc>').replace('</x-dc>','</x-dc><div id="three"><canvas id="under" width="840" height="426"></canvas><iframe id="car" title="Your Civic in 3D. Drag to turn it" allow="autoplay"></iframe><canvas id="over" width="840" height="426"></canvas></div><button id="start" type="button">Start the car</button></div></div></div><div id="tools"><button type="button" data-do="restart">Restart car</button><span class="seg"><button type="button" data-mode="auto" class="sel">Auto</button><button type="button" data-mode="day">Day</button><button type="button" data-mode="night">Night</button></span><button type="button" data-do="drive">Drive</button><button type="button" data-do="iphone">Disconnect iPhone</button><button type="button" data-do="full">Full screen</button><span id="cred">3D car: Nieve5677, CC BY. Car photo: NaBUru38, CC BY 3.0. Hangar: NASA Goddard, CC BY 2.0. Map: OpenStreetMap.</span></div>');
h=h.replace('</body>','<script src="https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js"></script><script src="car3d.js"></script></body>');
h=require('./ios.js')(h,{g,B,C,col,ab,IF:(v,b)=>'<sc-if value="{{ '+v+' }}">'+b+'</sc-if>',icons:{icPhone,icMaps,icOff,icI,icSet:require('./icons6.js')().icSet,...require('./icons6.js')()},sq:require('./icons6.js').SQ,asset:x=>'assets/'+x+'.'+(EXT[x]||'svg')});
// a new address per build, so old saved copies are never mixed in
h=h.replace(/((?:src|href)=")(proto\.css|ios\.css|glass\.js|run\.js|car3d\.js)"/g,'$1$2?v='+Date.now().toString(36)+'"');
fs.writeFileSync('prototype/index.html',h);
`+s.slice(j);
new Function('require',s)(require);
