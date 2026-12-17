# numbers every yield of the base-render generator in a copy of the debug page (/tmp/prof) and records the time each step takes
import re,json,shutil,os
s=open('/tmp/look5/index.html').read()
a=s.index('function* renderBaseG');b=s.index("\n// ---- per-frame composite",a)
body=s[a:b];names=[];out=[];pos=0
for m in re.finditer(r'yield(?=[;}])',body):
    nxt=(body[max(0,m.start()-60):m.start()]+' >> '+body[m.end():m.end()+60]).replace('\n',' ')
    names.append(nxt);out.append(body[pos:m.start()]+'yield %d'%(len(names)-1));pos=m.end()
out.append(body[pos:]);s=s[:a]+''.join(out)+s[b:]
drv="do{r=BG.next();if(!r.done&&bv){fx.drawImage(bc2,0,0,1,1,0,0,1,1);if(nt)fx.drawImage(lc2,0,0,1,1,0,0,1,1)}}while("
assert s.count(drv)==1
s=s.replace(drv,"do{const __t=performance.now(),__p=window.__pv===undefined?-1:window.__pv;r=BG.next();if(!r.done&&bv){fx.drawImage(bc2,0,0,1,1,0,0,1,1);if(nt)fx.drawImage(lc2,0,0,1,1,0,0,1,1)}(window.__SL=window.__SL||[]).push([__p,performance.now()-__t]);window.__pv=r.done?-1:r.value}while(")
os.makedirs('/tmp/prof',exist_ok=True)
open('/tmp/prof/index.html','w').write(s);json.dump(names,open('/tmp/prof/names.json','w'))
for f in ('map.json','hill.png','sea.png'):
    if os.path.exists('/tmp/look5/'+f): shutil.copy('/tmp/look5/'+f,'/tmp/prof/'+f)
print(len(names),'yields')
