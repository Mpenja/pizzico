"""Card backs, part one: the 1865 back in other inks, and backs built from the pack's own pictures inside its striped border.
Usage: python3 backs.py <folder of restored cards> <output folder>"""
import sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
CARDS,OUT=sys.argv[1],sys.argv[2]; W,H=1200,2100
card=lambda k:Image.open(f'{CARDS}/{k}.png').convert('RGB')
hexa=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
src=np.asarray(card('back')).astype(float); lum=src@np.array([.3,.59,.11])
lo,hi=np.percentile(lum,4),np.percentile(lum,80)
INK=np.clip((hi-lum)/(hi-lo),0,1); INK=np.clip((INK-.12)/.72,0,1)[...,None]   # how much ink lies at each point
rng=np.random.default_rng(3)
grain=np.asarray(Image.fromarray((rng.random((H//3,W//3))*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float)[...,None]/255-.5
def inked(ink,paper): return np.clip(hexa(paper)+grain*7,0,255)*(1-INK)+np.clip(hexa(ink)+grain*16,0,255)*INK
def save(a,name):
    im=a if isinstance(a,Image.Image) else Image.fromarray(np.clip(a,0,255).astype('uint8'))
    im.resize((440,770),Image.LANCZOS).save(f'{OUT}/{name}.webp',quality=82,method=6)
for n,i,p in (('blu','#22479a','#f1e8d2'),('mare','#1f5a58','#a9d2c5'),('rosso','#b23a2c','#f4e6cb'),('oro','#dcb552','#1d2f63'),('notte','#e9e2cc','#1b2440')): save(inked(i,p),n)

BOX=(222,158,988,1862)                                                   # the inside of the border
def panel(ink,paper,ground,line=None):
    im=Image.fromarray(np.clip(inked(ink,paper),0,255).astype('uint8')); d=ImageDraw.Draw(im); d.rectangle(BOX,fill=ground)
    if line: d.rectangle([BOX[0]+20,BOX[1]+20,BOX[2]-20,BOX[3]-20],outline=line,width=7)
    return im
def grainy(im): return Image.fromarray(np.clip(np.asarray(im).astype(float)+grain*9,0,255).astype('uint8'))
def disc(k,cx,cy,r,size,ring=None):
    """a round piece of a card; positions are fractions of its width"""
    c=card(k).crop([int(v*W) for v in (cx-r,cy-r,cx+r,cy+r)]).resize((size,size),Image.LANCZOS)
    m=Image.new('L',(size*3,size*3),0);ImageDraw.Draw(m).ellipse((4,4,size*3-5,size*3-5),fill=255);m=m.resize((size,size),Image.LANCZOS);c.putalpha(m)
    if not ring: return c
    e=size+44;o=Image.new('RGBA',(e*3,e*3),(0,0,0,0));d=ImageDraw.Draw(o);d.ellipse((3,3,e*3-4,e*3-4),fill=ring[1]);d.ellipse((24,24,e*3-25,e*3-25),fill=ring[0]);o=o.resize((e,e),Image.LANCZOS);o.alpha_composite(c,(22,22));return o
CX,CY=(BOX[0]+BOX[2])//2,(BOX[1]+BOX[3])//2
def twice(im,piece,x,y):
    """the same thing at the top and, turned half round, at the bottom"""
    for p,a,b in ((piece,x,y),(piece.rotate(180),2*CX-x,2*CY-y)): im.paste(p,(int(a-p.width/2),int(b-p.height/2)),p)
def star(d,x,y,r,f):
    d.polygon([(x+(r if k%2==0 else r*.42)*math.cos(math.pi*k/6-math.pi/2),y+(r if k%2==0 else r*.42)*math.sin(math.pi*k/6-math.pi/2)) for k in range(12)],fill=f)

P='#f3ead3'; N='#1b2a4a'
im=panel('#b23a2c',P,'#d9a945','#b23a2c'); twice(im,disc('t19',.4735,.470,.366,640,(P,N)),CX,CY-412)
save(grainy(im),'sole')

im=panel('#e2c65a','#1d2f63','#17264f','#e2c65a'); d=ImageDraw.Draw(im)
for x,y,r in ((-270,-745,30),(250,-760,44),(-90,-790,24),(300,-250,34),(-300,-215,46),(-150,-90,28),(60,-150,40),(230,-60,24),(-300,20,22),(0,-30,18)):
    star(d,CX+x,CY+y,r,P); star(d,CX-x,CY-y,r,P)
twice(im,disc('t18',.4805,.258,.131,470),CX,CY-465); save(grainy(im),'luna')

# stars, each lifted from card XVII by its ink
t17=card('t17')
def lift(k,box,mid=None):
    c=np.asarray(card(k).crop([int(v*W) for v in box])).astype(float); dist=np.abs(c-hexa('#f1ead6')).max(axis=2); a=np.clip((dist-26)/40,0,1); return Image.fromarray(np.dstack([c,a*255]).astype('uint8'),'RGBA')
S=[lift('t17',b) for b in ((.075,.185,.24,.365),(.72,.19,.9,.37),(.425,.40,.605,.565),(.095,.545,.255,.725))]
im=panel('#22479a',P,P,'#22479a'); 
for r in range(9):
    for q in range(4 if r%2==0 else 3):
        s=S[(r//2+q+r%2*2)%4].copy(); s.thumbnail((168,168)); x=BOX[0]+105+q*185+(0 if r%2==0 else 92); y=BOX[1]+118+r*184; im.paste(s,(int(x-s.width/2),int(y-s.height/2)),s)
save(grainy(im),'stelle')

im=panel('#e2c65a','#22386a','#22386a',None); c=disc('d2',.5045,.410,.379,350,(P,N))
for r in range(6):
    for q in range(3 if r%2 else 2):
        x=CX+(q-(1 if r%2 else .5))*386; y=CY+(r-2.5)*334; t=Image.new('RGBA',im.size,(0,0,0,0)); t.paste(c,(int(x-c.width/2),int(y-c.height/2)),c); im.paste(t.crop(BOX),BOX[:2],t.crop(BOX))
save(grainy(im),'danari')

# the woven crossing of the batons, repeated
b=card('b10').crop([int(v*W) for v in (.335,.695,.655,1.0)]).resize((383,365),Image.LANCZOS); tile=Image.new('RGB',(766,730)); fl=b.transpose(Image.FLIP_LEFT_RIGHT); fv=b.transpose(Image.FLIP_TOP_BOTTOM)
tile.paste(b,(0,0));tile.paste(fl,(383,0));tile.paste(fv,(0,365));tile.paste(fl.transpose(Image.FLIP_TOP_BOTTOM),(383,365))
im=panel('#1f5a58','#a9d2c5',P); t=Image.new('RGB',(766,2190));[t.paste(tile,(0,730*k)) for k in range(3)]; im.paste(t.crop((0,243,766,243+BOX[3]-BOX[1])),BOX[:2]); save(grainy(im),'bastoni')

# the pinch, twice
hand=Image.open(sys.argv[3]).convert('RGBA') if len(sys.argv)>3 else None
if hand:
    im=panel(N,P,'#a9d2c5',N); h=hand.copy(); h.thumbnail((700,700)); twice(im,h,CX+6,CY-400); save(grainy(im),'pizzico')
