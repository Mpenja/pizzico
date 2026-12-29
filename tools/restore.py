# Restoration by adjustment only: every line comes from the scan; nothing is drawn or generated.
import cv2,numpy as np,sys,glob,os
cv2.setNumThreads(1)
from multiprocessing import Pool
PAPER=np.float32([92.5,0.3,9.5]) # target paper, warm ivory (L,a,b)
def lab(im): return cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
def rgb(l): return np.clip(cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255).astype(np.uint8)
def paper(l):
    # local paper colour: average only of pixels that look like bare paper, blurred widely
    L=l[...,0];top=np.percentile(L,88);c=np.median(l[L>top-3].reshape(-1,3),0)
    d=np.sqrt((((l-c)/np.float32([8,2.2,6]))**2).sum(2));w=np.exp(-d**2).astype(np.float32)
    q=lambda x:cv2.resize(x,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA);s=150/8
    W=cv2.GaussianBlur(q(w),(0,0),s)+.02;o=(cv2.GaussianBlur(q(l*w[...,None]),(0,0),s)+.02*c)/W[...,None]
    return cv2.resize(o.astype(np.float32),(l.shape[1],l.shape[0]),interpolation=cv2.INTER_CUBIC)
def spots(l,p):
    L,a,b=cv2.split(l);bh=cv2.morphologyEx(L,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(2,(25,25)))
    m=((bh>14)&(b>1.5)&(a<13)&(a>-3)&(p[...,0]-L>16)).astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats(m,connectivity=8);keep=np.zeros_like(m)
    blue=cv2.blur(((b<-3)|(a>16)).astype(np.float32),(27,27))  # neighbourhood printed in blue or red: leave it alone
    mean=np.bincount(lb.ravel(),blue.ravel(),n)/np.maximum(st[:,4],1); ok=np.zeros(n,np.uint8)
    for i in range(1,n):
        x,y,w,h,A=st[i]
        if 5<A<420 and max(w,h)<34 and A/(w*h)>.33 and max(w,h)/min(w,h)<2.6 and mean[i]<.10: ok[i]=1
    keep=ok[lb]
    return cv2.dilate(keep,cv2.getStructuringElement(2,(7,7)))
def run(f,k=1.5):
    im=cv2.imread(f);l=lab(im);p=paper(l);m=spots(l,p)
    if 'back' not in f: im=cv2.inpaint(im,m,5,cv2.INPAINT_TELEA);l=lab(im)
    d=l-p; r=np.sqrt((d[...,0]/1.3)**2+d[...,1]**2+d[...,2]**2); r=cv2.GaussianBlur(r,(0,0),1.0)
    t=np.clip((r-4)/10,0,1);t=t*t*(3-2*t)
    fl=cv2.GaussianBlur(d[...,1],(0,0),5); fl=np.clip((fl-1.6)/3.0,0,1); t=np.maximum(t,fl)  # broad pink tint = printed flesh, keep it
    bl=np.clip((-d[...,2]-6)/14,0,1)   # blue ink: deepen rather than brighten
    kk=k-.38*bl; g=.30+(kk-.30)*t
    L=PAPER[0]+d[...,0]*(.30+(1.28+.10*bl-.30)*t); a=PAPER[1]+d[...,1]*g; b=PAPER[2]+d[...,2]*g
    if 'back' in f: a=a*0+1;b=b*0+6
    C=np.sqrt(a*a+b*b);s=np.where(C>58,(58+(C-58)*.35)/np.maximum(C,1),1)
    o=rgb(cv2.merge([np.clip(L,8,97),a*s,b*s]).astype(np.float32))
    return o,int(m.any() and cv2.connectedComponents(m)[0]-1)
def job(f):
    o,n=run(f);cv2.imwrite('clean/'+os.path.basename(f),o);return os.path.basename(f)[:-4],n
if __name__=='__main__':
    fs=[f'hi/{x}.png' for x in sys.argv[1:]] or sorted(glob.glob('hi/*.png'))
    with Pool() as P: print(P.map(job,fs))
