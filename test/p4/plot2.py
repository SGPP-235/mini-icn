import json,sys,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
plt.rcParams['font.family']='WenQuanYi Zen Hei';plt.rcParams['axes.unicode_minus']=False
fig,axs=plt.subplots(2,2,figsize=(15,14),dpi=100)
for col,(f,ttl) in enumerate([('/tmp/p4/tr_old.json','이전'),('/tmp/p4/tr_new.json','이번')]):
  d=json.load(open(f))
  for row,(lim,sub) in enumerate([((-25,25,-22,22),'하늘 (전체, km)'),((-2.6,2.6,-2.6,2.6),'지상 (공항, km)')]):
    ax=axs[row][col]
    for r in d['rw']:ax.plot([r['a'][0]/1000,r['b'][0]/1000],[r['a'][1]/1000,r['b'][1]/1000],color='#555',lw=3 if row==0 else 10,solid_capstyle='butt',alpha=.5)
    for k,t in d['tr'].items():
      if len(t)<3:continue
      air=[q for q in t if q[2]>0];gnd=[q for q in t if q[2]<=0]
      if row==0 and air:ax.plot([q[0]/1000 for q in t],[q[1]/1000 for q in t],color='#1f6fd1',lw=.9,alpha=.8)
      if row==1:
        segs=[];cur=[]
        for q in t:
          if q[2]>0:
            if cur:segs.append(cur);cur=[]
          else:cur.append(q)
        if cur:segs.append(cur)
        for sg in segs:
          ax.plot([q[0]/1000 for q in sg],[q[1]/1000 for q in sg],color='#d1601f',lw=1.1,alpha=.85)
          pb=[q for q in sg if q[3]]
          if pb:ax.plot([q[0]/1000 for q in pb],[q[1]/1000 for q in pb],'.',color='#2a9d4b',ms=3)
    ax.set_xlim(lim[0],lim[1]);ax.set_ylim(lim[2],lim[3]);ax.set_aspect('equal');ax.set_title(f'{ttl} · {sub}',fontsize=15);ax.grid(alpha=.2)
plt.tight_layout();plt.savefig(sys.argv[1])
