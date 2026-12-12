const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(5000);await p.selectOption('#selT','13');
console.log('gate',await p.evaluate(()=>window.__tow()));await p.waitForTimeout(9000);await p.screenshot({path:'/tmp/p3/tow1.png',clip:{x:150,y:150,width:560,height:420}});
for(let i=0;i<14;i++){await p.waitForTimeout(5000);const q=(await p.evaluate(()=>window.__P())).find(q=>q.id==='towtest');if(!q||q.ph==='park'){console.log('state',q&&q.ph,q&&q.gate,i);break}}
await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/p3/tow2.png',clip:{x:150,y:150,width:560,height:420}});console.log(errs);await b.close()})();
