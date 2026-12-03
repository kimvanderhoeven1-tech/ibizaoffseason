const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const root='/home/claude/ibizaoffseason';
const themes={kerst:['#5A2226','#D9B56C'],olijf:['#5E6246','#EFE6CF'],roomgoud:['#F6F1E6','#A4803C'],diepzee:['#1F3A4A','#EADFC6']};
const cards=[
 {name:'illu-squid',theme:'diepzee',svg:'squid.svg',kick:'Saturday 5 December · from 10:00',h1:'Fira des\nCalamar',sub:'Sant Carles · squid, seven bands, a kids\' zone · free'},
 {name:'illu-horse',theme:'olijf',svg:'horse.svg',kick:'Twice a month · Sant Llorenç',h1:'Not a ride.\nA walk.',sub:'With the horses of ZhiBiza · €20, all of it to the herd'},
 {name:'illu-lantern',theme:'kerst',svg:'lantern.svg',kick:'Friday 4 December · 18:00',h1:'The lights\ngo on',sub:'Santa Eulària & Sant Josep switch on · markets open'}];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const c of cards){const [bg,fg]=themes[c.theme];const svg=fs.readFileSync(path.join(root,'img/illu',c.svg),'utf8');
const html=`<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fraunces;src:url(file://${root}/img/brand/fonts/fraunces.woff2);font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;background:${bg};color:${fg};font-family:Fraunces,serif;font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1;position:relative;overflow:hidden}
.in{position:absolute;inset:0;padding:96px 90px 84px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center}
.brand{font-size:30px;letter-spacing:.12em;padding-left:.12em;font-weight:500}
.illu{width:520px;height:520px;color:${fg}}.illu svg{width:100%;height:100%}
.kick{font-size:24px;font-weight:500;letter-spacing:.32em;padding-left:.32em;text-transform:uppercase;opacity:.9;margin-bottom:26px}
h1{font-weight:400;font-size:112px;line-height:1.0;white-space:pre-line}
.sub{font-size:40px;margin-top:26px;opacity:.95;max-width:860px}
.bot{font-size:23px;font-weight:500;letter-spacing:.26em;padding-left:.26em;text-transform:uppercase;opacity:.9}
</style></head><body><div class="in"><div class="brand">IBIZA OFFSEASON</div><div class="illu">${svg}</div><div><div class="kick">${c.kick}</div><h1>${c.h1}</h1><div class="sub">${c.sub}</div></div><div class="bot">Your winter agenda · ibizaoffseason.com</div></div></body></html>`;
fs.writeFileSync('illu/_p.html',html);await p.goto('file://'+path.resolve('illu/_p.html'));await p.waitForTimeout(300);await p.screenshot({path:`illu/${c.name}.jpg`,type:'jpeg',quality:90});console.log(c.name);}
await b.close();})();
