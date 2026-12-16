// usage: node ord.js "x0,y0,x1,y1;..." (draw frame: y = -north)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
for(const v of process.argv[2].split(';')){const r=await p.evaluate(v=>window.__ORD(...v.split(',').map(Number)),v);console.log(v,'n',r.n,'bad',r.bad.length);for(const q of r.bad.slice(0,+process.argv[3]||40))console.log(JSON.stringify(q));for(const q of r.clips||[])console.log('clip',JSON.stringify(q))}
console.log(errs.slice(0,5));await b.close()})();
