// usage: node smoke.js [port] -> loads the release page (no debug hooks), pans, zooms, switches time and quality; prints page errors
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const port=process.argv[2]||8770;
for(const [nm,opt] of[['desk',{viewport:{width:1300,height:850}}],['phone',{...devices['iPhone 13']}]]){const ctx=await b.newContext(opt);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+': '+String(e)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|net::|Failed to load/.test(m.text()))errs.push(nm+' console: '+m.text().slice(0,200))});
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:'+port+'/index.html');await p.waitForTimeout(7000);await p.screenshot({path:'/tmp/v61/smoke_'+nm+'_0.png'});
if(nm==='desk'){await p.selectOption('#selT','13');await p.waitForTimeout(2500);await p.mouse.move(600,450);for(let i=0;i<8;i++){await p.mouse.wheel(0,-240);await p.waitForTimeout(120)}await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/v61/smoke_desk_1.png'});
 await p.mouse.down();for(let i=0;i<20;i++){await p.mouse.move(600-i*14,450-i*9);await p.waitForTimeout(30)}await p.mouse.up();await p.waitForTimeout(2000);await p.screenshot({path:'/tmp/v61/smoke_desk_2.png'});
 for(const q of['low','mid','high']){await p.selectOption('#selQ',q);await p.waitForTimeout(1500)}for(let i=0;i<14;i++){await p.mouse.wheel(0,300);await p.waitForTimeout(100)}await p.waitForTimeout(3000);await p.selectOption('#selT','22');await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/v61/smoke_desk_3.png'})}
await ctx.close()}
console.log('errors',JSON.stringify(errs.slice(0,8)));await b.close()})();
