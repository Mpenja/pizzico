"""Card backs, part two: six drawn for this app, about Genoa and Liguria. Writes SVG; a browser paints them (see backs_paint.sh)."""
import sys,math,random
OUT=sys.argv[1]; I='#1b2a4a'; P='#f3ead3'; W,H=440,770
def out(n,b,bg): open(f'{OUT}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{bg}"/>{b}</svg>')
R=lambda x,y,w,h,f,e='':f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" {e}/>'
A=lambda d,f='none',s='none',w=0,e='':f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" {e}/>'
C=lambda x,y,r,f,s='none',w=0:f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" stroke="{s}" stroke-width="{w}"/>'
G=lambda t,b:f'<g transform="{t}">{b}</g>'
half=lambda b:b+G(f'rotate(180 {W/2} {H/2})',b)

# ── Boccadasse, reflected
def boccadasse():
    b=R(0,0,W,250,'#a9d2c5')+C(352,62,30,P)
    for x,w,t,c,n in ((-14,86,96,'#d9b04c',2),(72,74,42,'#b8503f',2),(146,64,118,'#efe4c6',1),(210,84,64,'#d98f5c',2),(294,66,128,'#8fb0b4',1),(360,96,92,'#d9b04c',2)):
        b+=R(x,t,w,250-t,c,f'stroke="{I}" stroke-width="3.5"')+A(f'M{x-6} {t}L{x+w/2} {t-20}L{x+w+6} {t}Z','#8c3226',I,3.5,'stroke-linejoin="round"')
        for r in range(int((236-t)//44)):
            for q in range(n):
                wx=x+w*((q+.5)/n)-8; wy=t+16+r*44
                b+=R(wx-7,wy,7,24,'#2d5f63')+R(wx+16,wy,7,24,'#2d5f63')+R(wx,wy,16,24,I)
    b+=A(f'M0 250H{W}V282q-55 12-110 2t-110 4-110-4-110 4z','#d9cda4',I,3.5)
    b+=R(0,292,W,H/2-292,'#2d5f63')+A(f'M0 292q55-10 110 0t110 0 110 0 110 0v14H0z','#2d5f63')
    def boat(x,y,k,a,c): return G(f'translate({x} {y}) scale({k})',f'<g stroke="{I}" stroke-width="4" stroke-linejoin="round">'+A('M4 0V-62',s=I,w=4)+A('M8 -60C34 -46 42 -26 44 -8H8z',P)+A('M-52 0H56L42 26H-38z',a)+A('M-46 8H50L46 15H-42z',c)+'</g>')
    b+=boat(118,322,.9,P,'#a93a2c')+boat(318,334,.98,'#d9b04c','#22386a')
    b+=''.join(A(f'M{x} {y}q8-7 16 0t16 0',s='#a9d2c5',w=3,e='stroke-linecap="round"') for x,y in ((20,346),(196,318),(388,318),(200,362),(60,368),(376,370)))
    out('boccadasse',half(b),'#2d5f63')

# ── a painted front, as on so many Ligurian houses: stonework, frames and even windows done with a brush
def facciata():
    b=''; cw,ch=W/3,H/4
    for r in range(4):
        for q in range(3):
            x=q*cw+cw/2; y=r*ch; blind=(r,q) in ((1,1),(3,0)); wt=66; sh='#2f6b57'; dk='#1f4d40'
            b+=A(f'M{x-50} {y+36}H{x+50}L{x} {y+10}Z' if (r+q)%2==0 else f'M{x-50} {y+36}Q{x} {y-8} {x+50} {y+36}Z','#f0dfba',I,2.6)+A(f'M{x-14} {y+31}q14-13 28 0z' if (r+q)%2==0 else f'M{x-12} {y+31}q12-12 24 0z','#c9774f')
            b+=R(x-46,y+36,92,8,'#f0dfba',f'stroke="{I}" stroke-width="2.6"')+R(x-42,y+44,84,112,'#f0dfba',f'stroke="{I}" stroke-width="2.6"')+R(x-50,y+156,100,11,'#f0dfba',f'stroke="{I}" stroke-width="2.6"')
            b+=A(f'M{x-42} {y+167}h12v9q-6 7-12 0zM{x+30} {y+167}h12v9q-6 7-12 0z','#f0dfba',I,2.4)
            for s in (0,1):
                sx=x-33+s*33; open_=(r*3+q)%5==2
                b+=R(sx,y+52,33,98,I if open_ and not blind else sh,f'stroke="{I}" stroke-width="2.6"')
                if not(open_ and not blind): b+=''.join(R(sx+5,y+59+k*7.4,23,3.6,dk) for k in range(12))+R(sx+2,y+98,29,4,sh)
            if (r*3+q)%5==2 and not blind: b+=A(f'M{x-33} {y+52}h66v18q-16 10-33 0t-33 0z',P,I,2)+R(x-24,y+124,48,24,'#b8503f',f'stroke="{I}" stroke-width="2.4"')+''.join(C(x-20+k*10,y+121+(k%2)*3,7,'#4f8a5b') for k in range(5))+''.join(C(x-18+k*12,y+117,3.4,'#d9493a') for k in range(4))
    out('facciata',b,'#dd9a72')

# ── jeans: a twill, a seam and a leather label
def jeans():
    b=f'<defs><pattern id="t" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="9" height="9" fill="#27457f"/><rect width="9" height="3.4" fill="#4a6ba6"/><rect y="5.800" width="9" height="1.200" fill="#1c3566"/></pattern></defs>'+R(0,0,W,H,'url(#t)')
    st=lambda d:A(d,s='#d98a35',w=4.4,e='stroke-dasharray="15 7" stroke-linecap="round"')
    b+=R(196,0,48,H,'#1c3566','opacity=".28"')+R(196,0,3,H,'#152a54')+R(241,0,3,H,'#152a54')+st(f'M207 0V{H}')+st(f'M233 0V{H}')
    b+=st('M22 22H418V748H22Z')+st('M34 34H406V736H34Z')
    for x,y in ((52,52),(388,52),(52,718),(388,718)): b+=C(x,y,13,'#8a4a22')+C(x,y,10.5,'#cf8347')+C(x-2,y-2,4.5,'#eeb27d')
    b+=G('translate(220 385)',R(-112,-72,224,144,'#a9683a','rx="7" stroke="#6d3d1d" stroke-width="3"')+A('M-101 -61H101V61H-101Z',s='#f0d2a0',w=3.4,e='stroke-dasharray="11 6"')+'<text y="-12" text-anchor="middle" font-family="F" font-size="50" fill="#4a2510">Genova</text><path d="M-58 6H58" stroke="#4a2510" stroke-width="2.500"/><text y="42" text-anchor="middle" font-family="FI" font-size="29" fill="#4a2510">bleu de Gênes</text>')
    out('jeans',b,'#27457f')

# ── mezzaro: a flowering tree on a little hill, for the printed shawls of Genoa
def mezzaro():
    rnd=random.Random(11); r_='#b23a2c'; bl='#2f5f9e'; gr='#4f7d57'; go='#d9a945'; pk='#dd8f7c'; br='#6d4a32'
    def flower(x,y,r,c,c2,n=6):
        return G(f'translate({x:.1f} {y:.1f}) rotate({rnd.randrange(60)})',''.join(G(f'rotate({k*360/n})',A(f'M0 0C{r*.62} {-r*.35} {r*.5} {-r} 0 {-r}C{-r*.5} {-r} {-r*.62} {-r*.35} 0 0',c,I,1.7)) for k in range(n))+C(0,0,r*.3,c2,I,1.7))
    leaf=lambda x,y,a,l,c=gr:G(f'translate({x:.1f} {y:.1f}) rotate({a:.0f})',A(f'M0 0Q{l*.5} {-l*.42} {l} 0Q{l*.5} {l*.42} 0 0',c,I,1.5)+A(f'M3 0H{l*.8}',s=I,w=1))
    def pom(x,y,a): return G(f'translate({x} {y}) rotate({a})',A('M-7 -20L-9 -30L-3 -25L0 -32L3 -25L9 -30L7 -20Z',go,I,1.7)+C(0,0,21,r_,I,2)+A('M-9 -6Q0 -16 9 -6Q11 9 0 13Q-11 9 -9 -6Z',pk,I,1.6)+''.join(C(q,w,2.2,r_) for q,w in((-4,-4),(4,-4),(0,2),(-4,7),(4,7))))
    def bird(x,y,f,c): return G(f'translate({x} {y}) scale({f} 1)',A('M-30 14Q-52 28 -66 42Q-44 38 -22 22Z',bl,I,1.8)+A('M-32 16C-24 -10 4 -16 14 -20C18 -32 36 -30 36 -18L47 -14L35 -10C32 10 8 26 -32 16Z',c,I,2)+A('M-22 12C-14 -4 4 -4 12 0C4 14 -8 16 -22 12Z',go,I,1.7)+C(27,-19,2.4,I)+A('M-2 20L-4 32M6 18L6 31',s=I,w=2))
    b=A('M0 690Q60 640 130 664Q220 610 310 664Q380 640 440 690V770H0Z',gr,I,3)+A('M0 724Q70 690 140 712T290 708T440 726V770H0Z',go,I,2.4)+A('M96 770Q220 700 344 770Z',pk,I,2.4)
    trunk='M198 672C214 600 168 560 186 486C200 430 262 410 244 340C230 286 178 262 204 190C212 162 226 148 226 128L236 130C240 158 226 176 222 196C206 262 262 286 274 340C290 412 226 436 218 490C208 552 262 600 246 672Z'
    br_=['M192 540C140 520 96 540 70 496','M224 470C280 470 330 500 372 450','M262 392C320 390 362 372 372 318','M240 330C180 340 110 350 84 296','M208 250C160 250 110 236 92 180','M216 206C270 210 330 200 352 144','M228 150C200 110 170 100 140 92','M232 140C262 104 290 90 312 74','M196 590C150 600 110 612 84 596','M240 600C290 600 330 600 360 574']
    b+=''.join(A(d,s=I,w=11,e='stroke-linecap="round"')+A(d,s=br,w=6.5,e='stroke-linecap="round"') for d in br_)+A(trunk,br,I,3)+''.join(A(d,s=I,w=1.8) for d in ('M212 640C222 600 194 570 198 520','M232 640C232 600 214 580 212 540','M254 400C266 370 256 340 246 320','M212 240C212 220 214 210 218 196'))
    for x,y,a,l in ((150,528,-60,34),(112,522,70,32),(280,474,-70,34),(320,484,60,34),(310,386,-60,34),(344,372,50,30),(190,336,70,34),(140,334,-70,34),(160,246,70,32),(130,232,-80,30),(262,206,65,34),(300,194,-70,32),(186,108,-60,30),(262,108,-30,28),(130,606,-70,30),(300,598,-65,32),(330,592,70,28),(100,470,-120,32),(388,420,-50,30),(66,268,-110,30),(74,156,-120,30),(372,122,-50,30),(120,72,-150,28),(332,54,-40,28),(226,118,-90,34),(56,590,170,28),(384,560,-20,28),(392,300,-40,28)): b+=leaf(x,y,a,l)
    for x,y,r,c,c2 in ((66,484,31,r_,go),(376,440,32,pk,r_),(374,304,30,bl,go),(80,282,33,pk,go),(88,168,29,bl,P),(356,132,31,r_,P),(134,84,27,go,r_),(318,66,28,pk,r_),(230,92,30,r_,go),(76,596,24,go,r_),(368,564,26,bl,P),(148,480,18,bl,go),(300,430,18,go,r_),(302,340,17,r_,go),(150,390,18,go,bl),(158,196,16,r_,go),(288,160,16,bl,go),(180,56,16,bl,P),(272,44,16,go,r_),(60,396,18,bl,P),(392,214,18,go,r_),(38,90,16,r_,go),(406,60,16,bl,go),(40,226,14,go,r_),(120,430,12,pk,r_)): b+=flower(x,y,r,c,c2)
    b+=pom(322,530,20)+pom(140,296,-160)+pom(286,250,170)+bird(118,652,1,bl)+bird(334,650,-1,r_)+flower(218,718,0.1,go,go)
    out('mezzaro',b,'#f6eedb')

# ── ardesia: the split slate of Lavagna, laid like fish scales
def ardesia():
    rnd=random.Random(5); b=''; w=55; h=46; cols=['#3a4458','#46526a','#525f78','#5d6b84','#414a5c','#4b5b66','#3b4f5a','#667390','#574f66']
    for r in range(18,-2,-1):
        for q in range(-1,9):
            x=q*w+(w/2 if r%2 else 0); y=r*h-10; c=rnd.choice(cols); e=rnd.random()
            if e<.035: c='#a9d2c5'
            elif e<.06: c='#c98f5c'
            b+=A(f'M{x} {y}V{y+h}Q{x+3} {y+h+36} {x+w/2} {y+h+38}Q{x+w-3} {y+h+36} {x+w} {y+h}V{y}Z',c,'#1a2233',3)+A(f'M{x+5} {y+h+4}Q{x+9} {y+h+30} {x+w/2} {y+h+32}',s='#ffffff',w=2,e='opacity=".22" stroke-linecap="round"')+''.join(A(f'M{x+rnd.uniform(9,40):.0f} {y+h+rnd.uniform(-2,22):.0f}q6 {rnd.uniform(-3,3):.0f} {rnd.uniform(8,15):.0f} 0',s='#10182a',w=1.3,e='opacity=".45"') for _ in range(3))
    out('ardesia',b,'#3a4458')

# ── focaccia
def focaccia():
    rnd=random.Random(8); b='<defs><radialGradient id="g"><stop offset="0" stop-color="#a65f1e"/><stop offset=".55" stop-color="#c98330"/><stop offset="1" stop-color="#c98330" stop-opacity="0"/></radialGradient></defs>'
    for _ in range(46): x,y=rnd.uniform(0,W),rnd.uniform(0,H); b+=f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rnd.uniform(28,60):.0f}" ry="{rnd.uniform(18,42):.0f}" fill="{rnd.choice(["#f0c069","#e2a648","#d8943a","#efc67c"])}" opacity=".45"/>'
    for r in range(8):
        for q in range(5):
            x=44+q*88+(44 if r%2 else 0)+rnd.uniform(-7,7); y=44+r*98+rnd.uniform(-7,7)
            if x>470: continue
            k=rnd.uniform(.8,1.3); t=rnd.uniform(-35,35); j=lambda v:v+rnd.uniform(-3,3)
            hole=f'M{j(-21):.0f} {j(1):.0f}Q{j(-20):.0f} {j(-15):.0f} {j(-2):.0f} {j(-15):.0f}T{j(21):.0f} {j(0):.0f}Q{j(18):.0f} {j(15):.0f} {j(1):.0f} {j(14):.0f}T{j(-21):.0f} {j(1):.0f}Z'
            b+=G(f'translate({x:.0f} {y:.0f}) rotate({t:.0f}) scale({k:.2f})','<ellipse rx="42" ry="35" fill="url(#g)"/>'+A(hole,'#b06a22')+G('translate(0 3) scale(.84 .78)',A(hole,'#d49a2c'))+(A('M-11 1Q-4 -5 5 -2',s='#fbe6a4',w=2.6,e='stroke-linecap="round" opacity=".8"') if rnd.random()<.7 else ''))
            if rnd.random()<.45: q_,w_=x+rnd.uniform(30,52),y+rnd.uniform(28,50); b+=f'<ellipse cx="{q_:.0f}" cy="{w_:.0f}" rx="{rnd.uniform(5,11):.0f}" ry="{rnd.uniform(4,8):.0f}" fill="#c98330" opacity=".55"/>'
    for _ in range(120): x,y,s=rnd.uniform(0,W),rnd.uniform(0,H),rnd.uniform(3.5,7.5); b+=f'<g transform="translate({x:.0f} {y:.0f}) rotate({rnd.randrange(90)})"><rect x="1" y="1.500" width="{s:.1f}" height="{s:.1f}" fill="#8f5a1c" opacity=".5"/><rect width="{s:.1f}" height="{s:.1f}" fill="#fffaf0"/></g>'
    out('focaccia',b,'#e6ad50')
for f in (boccadasse,facciata,jeans,mezzaro,ardesia,focaccia): f()
