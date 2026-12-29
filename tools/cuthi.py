import cv2,numpy as np,glob,os,re
from PIL import Image,ImageDraw
S='/mnt/user-data/uploads/tarocchi/';W,H=1200,2100
RK={'Ace':1,'Jack':11,'Knight':12,'Queen':13,'King':14}
def cid(n):
    if n=='Back side': return 'back'
    m=re.match(r'Trump - (\d+)',n)
    if m: return f't{int(m[1])}'
    r,s=n.split(' of ');return {'Coins':'d','Cups':'c','Swords':'s','Batons':'b'}[s]+str(RK.get(r) or r)
rep=[]
for f in sorted(glob.glob(S+'*.jpg')):
    n=os.path.basename(f)[:-4];im=cv2.imread(f);h,w=im.shape[:2]
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int)
    b=np.concatenate([lab[:8].reshape(-1,3),lab[-8:].reshape(-1,3),lab[:,:8].reshape(-1,3),lab[:,-8:].reshape(-1,3)])
    bg=np.median(b,0);d=np.sqrt(((lab-bg)**2).sum(2));m=(cv2.GaussianBlur(d.astype(np.float32),(0,0),4)>9).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((41,41)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((41,41)))
    c=max(cv2.findContours(m,0,1)[0],key=cv2.contourArea);r=cv2.minAreaRect(c);p=cv2.boxPoints(r)
    s=p.sum(1);q=np.diff(p,axis=1)[:,0];quad=np.float32([p[s.argmin()],p[q.argmin()],p[s.argmax()],p[q.argmax()]])
    cw=np.linalg.norm(quad[1]-quad[0]);ch=np.linalg.norm(quad[3]-quad[0]);ang=np.degrees(np.arctan2(*(quad[1]-quad[0])[::-1]))
    rep.append((n,round(cw/w,3),round(ch/h,3),round(ch/cw,3),round(ang,2)))
    i=26;dst=np.float32([[-i,-i],[W+i,-i],[W+i,H+i],[-i,H+i]])
    o=cv2.warpPerspective(im,cv2.getPerspectiveTransform(quad,dst),(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'hi/{cid(n)}.png',o)
a=np.array([x[1:] for x in rep],float);print('min',a.min(0),'max',a.max(0),'med',np.median(a,0))
for x in rep:
    if abs(x[3]-np.median(a[:,2]))>.035 or abs(x[4])>1: print(x)
