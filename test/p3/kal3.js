const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(5000);
await p.selectOption('#selT','13');await p.waitForTimeout(800);await p.click('#tGt');await p.waitForTimeout(500);
const ids=await p.$$eval('#list .g[data-id]',e=>e.map(x=>[x.dataset.id,x.innerText]).filter(x=>/KAL/.test(x[1])).map(x=>x[0]));console.log(ids.length);
let n=0;for(const id of ids.slice(0,4)){await p.click(`#list .g[data-id="${id}"]`);await p.waitForTimeout(1200);const c=await p.$eval('canvas',e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await p.mouse.move(c[0],c[1]);for(let i=0;i<6;i++){await p.mouse.wheel(0,-300);await p.waitForTimeout(150)}await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/p3/kal_${'abcd'[n++]}.png`,clip:{x:c[0]-250,y:c[1]-200,width:500,height:400}})}
console.log(errs);await b.close()})();
