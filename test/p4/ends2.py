import json,math,collections,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
d=json.load(open('/home/user/mini-icn/map.json'));A=d['air']
def dec(r):
    x=y=0;out=[]
    for i in range(0,len(r),2):
        x+=r[i];y+=r[i+1];out.append((x/10,y/10))
    return out
ends=json.load(open('ends.json'))
fig,axs=plt.subplots(2,2,figsize=(16,16),dpi=80)
for ax,(x0,x1,y0,y1) in zip(axs.flat,[(2000,2700,0,600),(-1300,-500,1500,2600),(-200,800,-900,-200),(-1800,-1100,1200,1900)]):
    for ap in A['apron']:
        for r in ap:
            p=dec(r);ax.fill([q[0] for q in p],[q[1] for q in p],color='#ddd',zorder=0)
    for tw,ref,l in A['taxi']:
        p=dec(l);ax.plot([q[0] for q in p],[q[1] for q in p],'-',color='#c90' if tw else '#39c',lw=1,marker='.',ms=2)
    for e in ends:ax.plot(e[0],e[1],'r.',ms=8)
    for g in d['gates']:ax.plot(g['x'],g['y'],'g.',ms=6)
    ax.set_xlim(x0,x1);ax.set_ylim(y0,y1);ax.set_aspect('equal');ax.grid(alpha=.3)
plt.tight_layout();plt.savefig('/tmp/p4/ends2.png')
