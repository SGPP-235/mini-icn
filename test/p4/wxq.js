// usage: node wxq.js  -> screenshots across weather, quality and dusk to check the night light map
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1300,height:850}});p.on('pageerror',e=>errs.push(String(e)));await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
const shot=async(n)=>{await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/g1/w_'+n+'.png',clip:{x:0,y:46,width:968,height:804}})};
await p.evaluate(()=>document.body.dataset.go='1100,-1500,0.5');
await p.selectOption('#selQ','high');await p.selectOption('#selT','18');await shot('dusk18');
await p.selectOption('#selT','22');await p.selectOption('#selW','rain');await shot('rain22');
await p.selectOption('#selW','fog');await shot('fog22');await p.selectOption('#selW','snow');await shot('snow22');
await p.selectOption('#selW','clear');await p.selectOption('#selQ','low');await shot('low22');await p.selectOption('#selT','13');await shot('low13');
await p.selectOption('#selQ','high');await p.selectOption('#selT','6.2').catch(()=>{});await shot('dawn');
await p.close();
const ph=await b.newPage({...devices['iPhone 13']});ph.on('pageerror',e=>errs.push(String(e)));await ph.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await ph.goto('http://127.0.0.1:8765/index.html');await ph.waitForTimeout(4500);
await ph.evaluate(()=>document.body.dataset.go='1100,-1500,0.35');await ph.selectOption('#selT','22').catch(e=>errs.push('selT '+e.message.slice(0,60)));await ph.waitForTimeout(3000);await ph.screenshot({path:'/tmp/g1/w_phone22.png'});
console.log(errs);await b.close()})();
