const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
const r=await p.evaluate(()=>window.__DR());console.log('dropped',r.length);for(const q of r)console.log(q.join(' | '));await b.close()})();
