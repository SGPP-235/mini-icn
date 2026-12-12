const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
const k=d=>{const t=new Date(Date.now()+9*3600e3+d*60e3);return t.toISOString().slice(0,16).replace(/[-T:]/g,'')};
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,async r=>{const u=r.request().url();if(u.includes('raw.githubusercontent.com')){
 const ac=[{hex:'71c1',flight:'KAL101',lat:37.3,lon:126.3,alt_baro:3000,gs:250,track:150,t:'B77W',r:'HL7001'},{hex:'71c2',flight:'AAR731',lat:37.4489,lon:126.4505,alt_baro:'ground',gs:0,track:90,t:'A359',r:'HL8361'}];
 const fids=[{f:'KE0101',io:'A',st:'',g:'',r:'HL7001',t:'B77W',s:k(15),e:k(12),ap:'LAX',rm:'',tm:'P01'},
  {f:'KE0901',io:'D',st:'10',g:'10',r:'HL8008',t:'B77W',s:k(60),e:k(60),ap:'CDG',rm:'탑승중',tm:'P01'},
  {f:'OZ0102',io:'A',st:'230',g:'230',r:'HL7792',t:'A333',s:k(-50),e:k(-45),ap:'NRT',rm:'도착',tm:'P02'},
  {f:'7C1301',io:'D',st:'253',g:'253',r:'HL8500',t:'B738',s:k(30),e:k(40),ap:'FUK',rm:'지연',tm:'P03'},
  {f:'LJ0201',io:'D',st:'601',g:'124',r:'HL8222',t:'B738',s:k(50),e:k(50),ap:'KIX',rm:'',tm:'P01'},
  {f:'KE0017',io:'A',st:'15',g:'15',r:'HL7777',t:'A388',s:k(80),e:k(80),ap:'JFK',rm:'',tm:'P01'}];
 return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'text/plain'},body:JSON.stringify({now:Date.now()-60000,src:'adsb.lol',n:ac.length,ac,fids,fidsAt:Date.now()-120000})})}return r.abort()});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>/실시간/.test(document.getElementById('stTxt').textContent),null,{timeout:30000});
await p.waitForTimeout(1500);await p.click('#tGt');await p.waitForTimeout(500);
console.log(await p.$$eval('#list .grp',e=>e.map(x=>x.innerText.replace(/\s+/g,' '))));
console.log(await p.$$eval('#list .g',e=>e.map(x=>x.innerText.replace(/\s+/g,' ')).filter(t=>!/비어 있음/.test(t))));
const id=await p.$eval('#list .g[data-id^="fd"]',e=>e.dataset.id).catch(()=>null);console.log('fd id',id);
if(id){await p.click(`#list .g[data-id="${id}"]`);await p.waitForTimeout(1500);console.log(await p.$eval('#card',e=>e.innerText.replace(/\s+/g,' ')));await p.screenshot({path:'/tmp/p3/stand.png'})}
await p.click('#tFl');await p.waitForTimeout(300);await p.click('#list .row');await p.waitForTimeout(300);console.log(await p.$eval('#card',e=>e.innerText.replace(/\s+/g,' ')));
console.log('errors',errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await b.close()})();
