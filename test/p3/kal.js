const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:700},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/nokal|kal/i.test(m.text()))errs.push(m.text().slice(0,100))});
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(5000);
for(const [i,v] of [['a','park,4.5,0'],['b','park,4.5,3'],['c','park,4.5,5'],['d','arr,3.5,0']]){await p.evaluate(v=>document.body.dataset.kal=v,v);await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/p3/kal_${i}.png`,clip:{x:150,y:150,width:500,height:400}})}
console.log(errs);await b.close()})();
