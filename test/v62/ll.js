// usage: node ll.js outprefix [time=22]   night shots following an arriving, a taxiing and a departing aircraft
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);await p.selectOption('#selQ','high');await p.selectOption('#selT',process.argv[3]||'22');
await p.waitForTimeout(25000);
const pick=[["arr","p.ph==='arr'&&p.alt<2500&&p.alt>150"],["taxi","p.ph==='taxi'&&p.gs>5"],["dep","p.ph==='dep'&&p.alt<4000"],["land","p.ph==='arr'&&p.alt<=150"]];
for(const [nm,c] of pick){const r=await p.evaluate(c=>window.__EV(`(()=>{const p=[...planes.values()].find(p=>${c});if(!p)return null;sel=p.id;follow=true;focus(p,true);view.ts=1.7;return [p.cs,p.ph,Math.round(p.alt),Math.round(p.trk)]})()`),c);console.log(nm,JSON.stringify(r));if(!r)continue;await p.waitForTimeout(2500);await p.screenshot({path:`${process.argv[2]}_${nm}.png`,clip:{x:250,y:150,width:800,height:560}})}
console.log(errs.slice(0,5));await b.close()})();
