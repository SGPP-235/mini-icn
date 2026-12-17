// usage: node vac.js secs [disable] -> how often an apron vehicle is inside an aircraft outline (samples 4/s), with avoidance on or off
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(5000);await p.selectOption('#selQ','high');
if(process.argv[3])await p.evaluate(()=>window.__EV("acCheck=()=>0"));
await p.evaluate(()=>window.__EV("speed=4"));
const r=await p.evaluate(secs=>window.__EV(`new Promise(res=>{let n=0,inside=0,ids=new Set(),wait=0,turn=0,maxw=0;const W=new Map();const iv=setInterval(()=>{n++;for(const c of VEH){if(c.l.cls!=='s'||c.out!=null)continue;const [x,y]=lanePt(c.l,c.s);for(const a of GAC)if(inAc(a,x,y,.5)){inside++;ids.add(c);break}if(c.ab===1){wait++;W.set(c,(W.get(c)||0)+1);maxw=Math.max(maxw,W.get(c))}else W.delete(c);if(c.turnT>3)turn++}if(n>=${secs}*4){clearInterval(iv);res(JSON.stringify({samples:n,inside,vehIn:ids.size,waitAvg:wait/n,sitAvg:turn/n,maxWaitS:maxw/4*4,mv:GAC.filter(a=>a.mv).length,veh:VEH.filter(c=>c.l.cls==='s').length}))}},250)})`),+process.argv[2]||30);
console.log(r,errs.slice(0,3));await b.close()})();
