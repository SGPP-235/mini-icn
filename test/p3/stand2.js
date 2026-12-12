const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
const k=d=>{const t=new Date(Date.now()+9*3600e3+d*60e3);return t.toISOString().slice(0,16).replace(/[-T:]/g,'')};
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,async r=>{const u=r.request().url();if(u.includes('raw.githubusercontent.com')){
 const J=JSON.parse(require('fs').readFileSync('/tmp/p3/real.json','utf8'));J.now=Date.now()-60000;J.fidsAt=Date.now()-120000;
 return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'text/plain'},body:JSON.stringify(J)})}return r.abort()});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>/실시간/.test(document.getElementById('stTxt').textContent),null,{timeout:30000});
await p.waitForTimeout(1500);await p.click('#tGt');await p.waitForTimeout(500);
console.log(await p.$$eval('#list .grp',e=>e.map(x=>x.innerText.replace(/\s+/g,' '))));
console.log(await p.$$eval('#list .g',e=>e.map(x=>x.innerText.replace(/\s+/g,' ')).filter(t=>!/비어 있음/.test(t))));
const id=await p.$eval('#list .g[data-id^="fd"]',e=>e.dataset.id).catch(()=>null);console.log('fd id',id);
if(id){await p.click(`#list .g[data-id="${id}"]`);await p.waitForTimeout(1500);console.log(await p.$eval('#card',e=>e.innerText.replace(/\s+/g,' ')));await p.screenshot({path:'/tmp/p3/stand2.png'})}
await p.click('#tFl');await p.waitForTimeout(300);await p.click('#list .row');await p.waitForTimeout(300);console.log(await p.$eval('#card',e=>e.innerText.replace(/\s+/g,' ')));
console.log('errors',errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await b.close()})();
