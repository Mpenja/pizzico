# Re-inks lettering from the ink that survives in the scan (blue traces joined up); no fonts, no generated shapes.
import cv2,numpy as np,glob,os,sys,shutil
import restore as R
BOT=dict(t0=(12,17),t1=(22,24),t2=(22,24),t3=(22,26),t4=(31,34),t5=(18,10),t6=(28,21),t7=(26,26),t8=(15,15),t9=(21,14),t10=(37,34),t11=(22,18),t12=(28,18),t14=(10,8),t15=(31,24),t16=(20,15),t17=(22,22),t18=(30,30),t19=(23,23),t20=(28,30),t21=(28,30),d12=(34,26),d13=(30,32),d14=(26,24),c12=(18,15),c13=(16,12),c14=(24,20),s12=(24,32),s13=(38,38),s14=(10,10),b12=(28,28),b13=(34,30),b14=(30,26))
TOP=dict(t1=(62,62),t2=(78,78),t3=(75,81),t4=(69,69),t5=(66,66),t6=(84,84),t7=(78,78),t8=(72,72),t9=(63,63),t10=(71,71),t11=(73,73),t12=(67,67),t13=(78,64),t14=(62,70),t15=(87,87),t16=(81,81),t17=(76,76),t18=(66,66),t19=(66,66),t20=(74,74),t21=(71,71))
H,W=2100,1200;Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def band(c):
    f=lambda ab:(ab[0]+(ab[1]-ab[0])*X/W)*2
    m=np.zeros((H,W),np.float32)
    if c in BOT: m=np.maximum(m,np.clip((Y-(1900+f(BOT[c])-2))/6,0,1))
    if c in TOP: m=np.maximum(m,np.clip((f(TOP[c])+8-Y)/6,0,1))
    return m
def density(c):
    l=R.lab(cv2.imread(f'hi/{c}.png'));p=R.paper(l);return np.clip((p[...,2]-l[...,2]-2.5)/13,0,1),l,p
# (blur, low, high): how far to bridge gaps. Default is light; worn cards get more.
P0=(1.9,.27,.55)
P=dict({c:(2.6,.17,.40) for c in 't1 t2 t8 t11 t15 t18 t19 t20 t6 t7 t12 c14 t21 t4'.split()},**{c:(3.1,.12,.32) for c in 't0 t3 t5 t9 t14 t17 s14 c13'.split()},**{c:(1.6,.36,.66) for c in 't10 d12 s12 d13 b13 d14 c12 b12'.split()})
def ink(im,dens,mask,s,lo,hi,amt=1.):
    m=cv2.GaussianBlur(dens,(0,0),s);a=np.clip((m-lo)/(hi-lo),0,1);a=a*a*(3-2*a)*mask*amt*(1-.30*np.clip(GRAIN-.75,0,1))
    l=R.lab(im);tone=cv2.GaussianBlur(dens,(0,0),1.2)
    t=np.dstack([38-5*tone+2.6*GRAIN,9+0*tone,-39+0*tone]).astype(np.float32)
    dark=(l[...,0]<t[...,0])&(l[...,2]<-10);a=np.where(dark,0,a)[...,None].astype(np.float32)
    return R.rgb(l*(1-a)+t*a)
# Donor letters: every one is cut from another card of this same 1865 pack.
G=dict(V=('t7',490,54,599,142),I=('t7',600,54,657,142),A=('t6',352,1955,479,2050),A2=('t6',608,1955,739,2050),N=('t6',738,1955,858,2050),T=('t1',778,1951,872,2043),Z=('t20',780,1966,864,2054),R=('t9',500,1948,587,2040),S=('s13',775,1988,850,2080),B=('b14',512,1957,592,2046),P=('c13',988,1941,1067,2032),D=('s13',600,1988,700,2080),M=('t9',704,1944,822,2039),L=('t18',226,1977,327,2066),E=('s13',136,1988,214,2080),J=('t6',256,1956,315,2051))
PUT=dict(t17=[('V',535,68,648,138),('I',676,69,725,138)],t5=[('V',570,48,702,137)],t15=[('V',606,58,728,148)],
t14=[('L',28,1943,122,2029),('A',135,1937,226,2031),('M',453,1947,560,2038),('P',567,1948,634,2038),('R',716,1950,800,2039),('A2',786,1948,872,2039),('Z',956,1954,1035,2040),('A',1043,1954,1131,2043)],
s14=[('R',88,1945,170,2027),('E',198,1946,273,2028),('S',503,1952,559,2032),('P',577,1952,649,2033)],
t9=[('L',211,1949,312,2041)],t0=[('J',150,1936,212,2029),('L',212,1935,316,2030),('A',503,1940,614,2031),('T',617,1932,732,2024),('T',749,1931,868,2023)],
c13=[('N',331,1954,424,2036),('A',424,1951,522,2037),('D',561,1949,652,2037),('P',906,1945,982,2031)],
t1=[('B',389,1958,470,2037)],t3=[('R',439,1965,512,2048)],t11=[('A2',966,1954,1098,2030)],c14=[('D',314,1965,399,2041)],t19=[('L',643,1959,735,2053)],s12=[('P',849,1977,906,2055),('D',988,1978,1060,2059),('A2',1056,1976,1142,2062)])
_g={}
def glyph(k):
    if k not in _g:
        c,x0,y0,x1,y1=G[k];d=density(c)[0][y0:y1,x0:x1];a=np.clip((cv2.GaussianBlur(d,(0,0),2.0)-.22)/.25,0,1)
        n,lb,st,_=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8));i=1+st[1:,4].argmax()
        a=a*cv2.dilate((lb==i).astype(np.uint8),np.ones((5,5)));x,y,w,h=st[i][:4];_g[k]=a[y:y+h,x:x+w]
    return _g[k]
def patch(c,dens):
    L=PUT.get(c,[]);dens=dens.copy()
    for k,x0,y0,x1,y1 in L: dens[y0-2:y1+2,x0:x1]=0
    for k,x0,y0,x1,y1 in L: dens[y0:y1,x0:x1]=np.maximum(dens[y0:y1,x0:x1],cv2.resize(glyph(k),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA))
    return dens
def erase(c,im):
    # clear the broken traces where a donor letter goes, back to this card's paper colour
    for k,x0,y0,x1,y1 in PUT.get(c,[]):
        q=im[y0-2:y1+2,x0:x1];l=R.lab(q);m=((l[...,2]<6)|(l[...,0]<86)).astype(np.uint8);m=cv2.dilate(m,np.ones((5,5),np.uint8))
        im[y0-2:y1+2,x0:x1]=cv2.inpaint(q,m,4,cv2.INPAINT_TELEA) if m.mean()<.9 else np.median(im[1990:2040,60:1140].reshape(-1,3)[im[1990:2040,60:1140].reshape(-1,3).min(1)>200],0)
    return im
rng=np.random.default_rng(1865)
_n=lambda s:(lambda z:z/z.std())(cv2.GaussianBlur(rng.standard_normal((2100,1200)).astype(np.float32),(0,0),s))
GRAIN=np.clip(.55*_n(1.3)+.6*_n(4),-2.5,2.5)
BOOST={'t17'}
PIPS={f'{s}{n}' for s in 'sb' for n in range(2,11)}
STRONG={'t13','d5','d6','d10'}|PIPS
def strong(c):
    # deeper colour, crisper printed detail, then the worn blue lines joined up from their own traces
    im,_=R.run(f'hi/{c}.png',k=1.5 if c in PIPS else 1.6);src=R.lab(cv2.imread(f'hi/{c}.png'));p=R.paper(src);l=R.lab(im)
    d=src-p;r=cv2.GaussianBlur(np.sqrt((d[...,0]/1.3)**2+d[...,1]**2+d[...,2]**2),(0,0),2);inkd=np.clip((r-5)/9,0,1)
    L=cv2.GaussianBlur(l[...,0],(0,0),.9);g=.25 if c in PIPS else 1.0
    l[...,0]=np.clip(l[...,0]+inkd*(np.minimum(g*(L-cv2.GaussianBlur(L,(0,0),14)),2)-(0 if c in PIPS else 5)),8,96);im=R.rgb(l)
    bh=cv2.morphologyEx(cv2.GaussianBlur(src[...,0],(0,0),1.2),cv2.MORPH_BLACKHAT,cv2.getStructuringElement(2,(21,21) if c in PIPS else (61,61)))
    lines=np.clip((bh-3.5)/11,0,1)*np.clip((p[...,2]-src[...,2]-1.5)/7,0,1)*((X>16)&(X<W-16)&(Y>22)&(Y<H-22))
    im=ink(im,lines.astype(np.float32),1-band(c),2.0,.15,.42,amt=.88)
    if c in PIPS:   # worn tips at both ends: bridge wider gaps, blue on bare paper only
        dens,_,_=density(c);t0,b0=(335,1790) if c[0]=='s' else (470,1630);e=np.clip((t0-Y)/16,0,1)+np.clip((Y-b0)/16,0,1);e*=(X>70)&(X<W-70)&(Y>90)&(Y<H-90)
        im=ink(im,dens,e.astype(np.float32),3.0,.16,.36,amt=.9)
    return im
def boost(c):
    im,_=R.run(f'hi/{c}.png',k=2.05);l=R.lab(cv2.imread(f'hi/{c}.png'));p=R.paper(l)
    bh=cv2.morphologyEx(cv2.GaussianBlur(l[...,0],(0,0),1),cv2.MORPH_BLACKHAT,cv2.getStructuringElement(2,(31,31)))
    d=np.clip((bh-4)/12,0,1)*np.clip((p[...,2]-l[...,2]-1.5)/7,0,1);d*=(X>16)&(X<W-16)&(Y>22)&(Y<H-22)
    return ink(im,d,1-band(c),1.5,.16,.46,amt=.82)
def do(c):
    im=strong(c) if c in STRONG else boost(c) if c in BOOST else cv2.imread(f'clean/{c}.png')
    if c in BOT or c in TOP:
        dens,l,p=density(c);inside=(X>16)&(X<W-16)&(Y>22)&(Y<H-22);dens=dens*inside
        dens=patch(c,dens);im=erase(c,im);im=ink(im,dens,band(c),*P.get(c,P0),amt=.93)
    if c[0] in 'sb' and c[1:].isdigit() and 2<=int(c[1:])<=10:   # side numerals of swords and batons
        dens,l,p=density(c);sw=c[0]=='s';xl,xr=(150,1082) if sw else (168,1036)
        m=((X>18)&(X<W-18)&((X<xl)|(X>xr))&(Y>800)&(Y<1310)).astype(np.float32)
        im=ink(im,dens,cv2.GaussianBlur(m,(0,0),2)*m,*((2.8,.14,.36) if c in 's4 s9 b4 b6 b9 b2 b7'.split() else (2.1,.22,.48)),amt=.93)
    cv2.imwrite(f'final/{c}.png',im)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool() as P: P.map(do,sys.argv[1:] or [os.path.basename(f)[:-4] for f in glob.glob('clean/*.png')])
