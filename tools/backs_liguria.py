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

# ── San Pietro at Portovenere, on its rock at the mouth of the gulf of La Spezia
def portovenere():
    W1='#f3ead3'; D='#3a4458'; sw=f'stroke="{I}" stroke-width="3.2" stroke-linejoin="round"'
    b=R(0,0,W,150,'#e9b872')+R(0,120,W,90,'#efc78a')+R(0,200,W,90,'#f4d8a8')+R(0,280,W,140,'#f8e6c6')+C(92,128,46,'#f8ecd0')
    b+=''.join(A(f'M{x} {y}q9-9 18 0q9-9 18 0',s=I,w=2.6,e='stroke-linecap="round"') for x,y in ((40,232),(92,260),(150,206)))
    b+=A('M-4 420Q40 372 96 384T190 400V432H-4Z','#8fb0b4',I,3)                                                  # Palmaria, across the water
    b+=R(0,416,W,354,'#2d5f63')+''.join(A(f'M{x} {y}q8-7 16 0t16 0',s='#a9d2c5',w=3,e='stroke-linecap="round"') for x,y in ((18,452),(84,476),(20,520)))
    def bands(x,y,w,h,n): return R(x,y,w,h,W1)+''.join(R(x,y+h*(2*k+1)/(2*n+1),w,h/(2*n+1),D) for k in range(n))+R(x,y,w,h,'none',sw)
    pair=lambda x,y,k=1:G(f'translate({x} {y}) scale({k})',A('M-14 30V8a14 14 0 0 1 28 0V30Z',W1,I,2.6)+A('M-10 28V10a4.500 5 0 0 1 9 0V28ZM1 28V10a4.500 5 0 0 1 9 0V28Z',I))
    # the bell tower
    b+=bands(262,176,92,240,11)+A('M254 176L308 96L362 176Z','#b8503f',I,3.2,'stroke-linejoin="round"')+R(254,170,108,10,W1,sw)+A('M308 96V72M299 82H317',s=I,w=3.6)
    b+=''.join(pair(x,y) for y in (194,250) for x in (287,329))
    # the striped church, its gable toward us
    b+=f'<clipPath id="g"><path d="M150 470V330L222 270L294 330V470Z"/></clipPath><g clip-path="url(#g)">'+R(150,262,144,210,W1)+''.join(R(150,270+k*24,144,12,D) for k in range(9))+'</g>'+A('M150 470V330L222 270L294 330V470Z','none',I,3.2,'stroke-linejoin="round"')+A('M138 338L222 266L306 338',s=I,w=13,e='stroke-linejoin="round" stroke-linecap="round"')+A('M138 338L222 266L306 338',s='#b8503f',w=7,e='stroke-linejoin="round" stroke-linecap="round"')
    b+=C(222,330,17,W1,I,3)+C(222,330,10,I)+''.join(A(f'M222 330L{222+15*math.cos(k*math.pi/3):.1f} {330+15*math.sin(k*math.pi/3):.1f}',s=W1,w=2) for k in range(6))
    b+=A('M198 470V416Q200 388 222 374Q244 388 246 416V470Z',W1,I,3)+A('M206 470V418Q208 396 222 385Q236 396 238 418V470Z','#8c3226',I,2.6)
    # the older chapel of dark stone, and the arches of the terrace
    b+=R(294,392,84,80,'#6d6a72',sw)+A('M288 394L300 368H372L384 394Z','#b8503f',I,3.2,'stroke-linejoin="round"')+A('M322 446V424a13 13 0 0 1 26 0V446Z',I)+''.join(A(f'M{x} {y}h{w}',s='#8b8790',w=3,e='stroke-linecap="round"') for x,y,w in ((302,408,18),(352,412,16),(302,436,12),(356,440,14),(304,460,20)))
    b+=R(34,408,116,64,W1,sw)+R(28,400,122,10,'#e2cfa6',sw)+''.join(A(f'M{x} 472V438a11.500 13 0 0 1 23 0V472Z','#2d5f63',I,2.8) for x in (43,75,107))+R(28,470,362,12,'#e2cfa6',sw)
    # the rock, in slanting slabs of light and shade
    m,l,d,k_='#a08a75','#c9b496','#7a675a','#5f5049'; e='stroke-linejoin="round"'
    b+=A('M20 482H398L414 512L404 536L436 566L428 596L460 640V700H-20V648L14 622L6 590L34 560L24 524Z',m,I,3.4,e)
    for q,c in (('M20 482H92L70 520L88 546L40 590L58 622L20 660L-20 700V648L14 622L6 590L34 560L24 524Z',l),('M92 482H150L128 530L70 520Z',m),('M70 520L128 530L104 572L88 546Z',d),('M150 482H214L188 540L128 530Z',l),
        ('M128 530L188 540L150 600L104 572Z',m),('M104 572L150 600L120 660L58 622L40 590L88 546Z',d),('M214 482H270L262 526L188 540Z',d),('M188 540L262 526L240 590L150 600Z',l),('M150 600L240 590L216 660L120 660Z',m),
        ('M270 482H334L320 534L262 526Z',m),('M262 526L320 534L306 596L240 590Z',d),('M240 590L306 596L300 664L216 660Z',l),('M334 482H398L414 512L404 536L320 534Z',d),('M320 534L404 536L380 590L306 596Z',m),
        ('M306 596L380 590L372 660L300 664Z',d),('M404 536L436 566L428 596L460 640V700H372V660L380 590Z',k_)): b+=A(q,c)
    b+=''.join(A(t,s=I,w=2,e='stroke-linecap="round" opacity=".55"') for t in ('M100 492L84 512','M164 494L148 522','M226 496L214 524','M286 494L280 516','M352 494L342 522','M160 552L140 580','M212 552L196 580','M284 546L272 576','M350 548L336 580','M60 572L40 594','M100 600L84 620','M176 616L160 646','M262 608L252 644','M338 610L328 644','M412 572L402 600'))
    b+=A('M20 482H398L414 512L404 536L436 566L428 596L460 640V700H-20V648L14 622L6 590L34 560L24 524Z','none',I,3.4,e)
    for x,y,k in ((34,486,1),(168,488,.8),(372,488,1.05),(300,538,.75),(100,574,.7)): b+=G(f'translate({x} {y}) scale({k})',A('M-24 6Q-28 -8 -14 -9Q-10 -20 2 -16Q14 -20 17 -9Q30 -7 25 6Z','#4f7d57',I,2.8,e)+C(-9,-4,2.6,'#d9b04c')+C(5,-9,2.6,'#d9b04c')+C(15,-2,2.6,'#d9b04c'))
    # the sea at its foot, and a boat
    foam=lambda y,w:f'M-10 {y}'+''.join(f'q9 {-w} 18 0t18 0' for _ in range(14))
    b+=A(foam(646,9)+f'V{H+10}H-10Z','#2d5f63',I,3.2)+A(foam(642,9),s=P,w=5,e='stroke-linecap="round"')
    b+=G('translate(142 716) scale(.95)',f'<g stroke="{I}" stroke-width="4" stroke-linejoin="round">'+A('M4 0V-60',s=I,w=4)+A('M8 -58C36 -44 44 -24 46 -8H8z',P)+A('M-52 0H56L42 25H-38z','#d9b04c')+A('M-46 8H50L46 15H-42z','#22386a')+'</g>')
    b+=''.join(A(f'M{x} {y}q8-7 16 0t16 0',s='#a9d2c5',w=3,e='stroke-linecap="round"') for x,y in ((26,690),(230,686),(330,676),(372,712),(268,730),(30,746),(210,756),(344,752),(392,664)))
    out('portovenere',b,'#f8e6c6')
for f in (boccadasse,facciata,jeans,mezzaro,ardesia,portovenere): f()
