# Traces the Korean Air tail mark (user-supplied reference image) into the KLOGO point list used in src/s2.js.
# Needs opencv-python-headless and numpy; input path is the reference PNG, output /tmp/kal/logo.json.
import cv2, numpy as np, json
a=cv2.imread('/mnt/user-data/uploads/3cca420e-image.png')
m=((a.astype(int).sum(2))<480).astype(np.uint8)*255
h,w=m.shape;cx,cy,R=w/2,h/2,max(w,h)/2
cs,hier=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
out=[]
for c in cs:
    if cv2.contourArea(c)<50:continue
    ap=cv2.approxPolyDP(c,1.2,True)[:,0,:]
    out.append([[round((x-cx)/R,3),round(-(y-cy)/R,3)] for x,y in ap])
print(len(out),[len(o) for o in out])
s=json.dumps([[v for p in o for v in p] for o in out],separators=(',',':'))
open('/tmp/kal/logo.json','w').write(s);print(len(s))
# preview
img=np.full((300,300,3),255,np.uint8)
for o in out:
    pts=np.array([[150+x*140,150-y*140] for x,y in o],np.int32);cv2.fillPoly(img,[pts],(100,23,6))
cv2.imwrite('/tmp/kal/prev.png',img)
