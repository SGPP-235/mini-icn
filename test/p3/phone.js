const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/ERR_|CORS|Failed to load|fetch/i.test(t))errs.push(t.slice(0,200))});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(9000);await p.screenshot({path:'/tmp/p3/ph1.png'});
await p.tap('#sheetH');await p.waitForTimeout(900);await p.screenshot({path:'/tmp/p3/ph2.png'});
await p.tap('#sheetH');await p.waitForTimeout(500);await p.tap('#optB');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/p3/ph3.png'});
await p.tap('#optB');await p.waitForTimeout(300);
const box=await p.locator('#cv').boundingBox();const x=box.x+box.width/2,y=box.y+box.height/2;await p.touchscreen.tap(x,y);await p.waitForTimeout(150);await p.touchscreen.tap(x,y);await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/p3/ph4.png'});
console.log(JSON.stringify(errs.filter(e=>!/DBG/.test(e)).slice(0,8)));console.log(JSON.stringify(errs.filter(e=>/DBG perf/.test(e))));await b.close()})();
