const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(5000);
const c=await p.$eval('canvas',e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});
const shot=async(tm,name,wheel)=>{await p.selectOption('#selT',tm);await p.waitForTimeout(600);await p.click('#tGt');await p.waitForTimeout(400);const ids=await p.$$eval('#list .g[data-id]',e=>e.map(x=>x.dataset.id));
 await p.click(`#list .g[data-id="${ids[7]}"]`);await p.waitForTimeout(1200);await p.mouse.move(c[0],c[1]);for(let i=0;i<Math.abs(wheel);i++){await p.mouse.wheel(0,wheel>0?-300:300);await p.waitForTimeout(150)}await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/p3/toon_${name}.png`,clip:{x:c[0]-330,y:c[1]-230,width:660,height:460}})};
await shot('13','noon_far',-3);await shot('13','noon_mid',3);await shot('13','noon_near',4);await shot('17.1','dusk',0);await shot('22','night',0);
console.log(errs);await b.close()})();
