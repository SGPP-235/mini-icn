import json,math,sys
d=json.load(open(sys.argv[1]))
for id,t in d['tr'].items():
  g=[q for q in t if q[2]<=0 and not q[3]]
  # positions deduped
  P=[g[0]] if g else []
  for q in g[1:]:
    if math.hypot(q[0]-P[-1][0],q[1]-P[-1][1])>2:P.append(q)
  hs=[math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]) for i in range(len(P)-1)]
  L=[math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]) for i in range(len(P)-1)]
  for i in range(len(hs)):
    tot=0;s=0
    for j in range(i+1,len(hs)):
      dh=(hs[j]-hs[j-1]+math.pi)%(2*math.pi)-math.pi;tot+=dh;s+=L[j]
      if s>float(sys.argv[2]):break
      if abs(tot)>math.radians(150):print(id,'U-turn near',round(P[i][0]),round(P[i][1]),'within',round(s),'m');break
    else:continue
    break
