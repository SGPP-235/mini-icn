const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const J=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));const age=+(process.argv[3]||40);J.now=Date.now()-age*1000;J.fidsAt=Date.now();
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,async r=>{const u=r.request().url();
 if(u.includes('raw.githubusercontent.com'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'text/plain'},body:JSON.stringify(J)});
 if(u.includes('open-meteo'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({current:{temperature_2m:1,weather_code:0,cloud_cover:0,wind_speed_10m:10,wind_direction_10m:330,visibility:20000,pressure_msl:1022},daily:{sunrise:['2026-12-10T07:40'],sunset:['2026-12-10T17:15']}})});
 return r.abort()});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>/실시간/.test(document.getElementById('stTxt').textContent),null,{timeout:30000});
const RW=await p.evaluate(()=>window.__RW());const near=(x,y,trk)=>{let best=null;for(const r of RW)for(const [a,bb] of[[r.a,r.b],[r.b,r.a]]){const L=Math.hypot(bb[0]-a[0],bb[1]-a[1]),dx=(bb[0]-a[0])/L,dy=(bb[1]-a[1])/L;const s=(x-a[0])*dx+(y-a[1])*dy,o=(x-a[0])*dy-(y-a[1])*dx;if(!best||Math.abs(o)<Math.abs(best[2]))best=[r.ref,Math.round(s),Math.round(o)]}return best};
const watch=(process.argv[4]||'').split(',');
for(let t=0;t<=90;t+=+(process.argv[5]||10)){const P=await p.evaluate(()=>window.__P());for(const q of P.filter(q=>watch.includes(q.cs)))console.log('t',t,q.cs,q.ph,'alt',Math.round(q.alt),'gs',Math.round(q.gs),'roll',q.roll,'path',q.path,near(q.x,q.y));await p.waitForTimeout(1000*(+(process.argv[5]||10)))}
console.log('mode',await p.evaluate(()=>window.__M()),errs);await b.close()})();
