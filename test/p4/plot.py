import json,sys,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;plt.rcParams['font.family']='WenQuanYi Zen Hei';plt.rcParams['axes.unicode_minus']=False
fig,axs=plt.subplots(1,2,figsize=(16,8.6),dpi=110)
for ax,(f,ttl) in zip(axs,[('/tmp/p4/tr_old.json','이전: 꺾인 직선 경로'),('/tmp/p4/tr_new.json','이번: 선회 반경을 가진 곡선 경로')]):
  d=json.load(open(f))
  for r in d['rw']:ax.plot([r['a'][0]/1000,r['b'][0]/1000],[r['a'][1]/1000,r['b'][1]/1000],color='#555',lw=3,solid_capstyle='butt')
  for k,t in d['tr'].items():
    if len(t)<3:continue
    xs=[q[0]/1000 for q in t];ys=[q[1]/1000 for q in t];air=any(q[2]>0 for q in t)
    ax.plot(xs,ys,color='#1f6fd1' if air else '#d1601f',lw=.9,alpha=.8)
  ax.set_xlim(-25,25);ax.set_ylim(-22,22);ax.set_aspect('equal');ax.set_title(ttl,fontsize=16);ax.grid(alpha=.2);ax.set_xlabel('km (동쪽)');ax.set_ylabel('km (북쪽)')

plt.tight_layout();plt.savefig(sys.argv[1])
