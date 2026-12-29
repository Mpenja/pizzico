"""Card backs, part two: eighteen drawn for this app, all about Liguria. Writes SVG; a browser paints them (see backs_paint.sh)."""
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
# ───────── the Cinque Terre, five villages, and Levanto next door ─────────
ST='stroke-linejoin="round" stroke-linecap="round"'; PAL=['#d9b04c','#b8503f','#efe4c6','#d98f5c','#8fb0b4','#dd9a8a','#e6c78a','#c96f4e']; SEA='#2d5f63'; SH='#2f6b57'
def house(x,y,w,h,c,n=2,gap=34,lit=None,roof='#8c3226',rh=12,line=I,shut=SH,sw=3):
    b=R(x,y,w,h,c,f'stroke="{line}" stroke-width="{sw}"')
    if roof: b+=A(f'M{x-4:.1f} {y}L{x+5:.1f} {y-rh}H{x+w-5:.1f}L{x+w+4:.1f} {y}Z',roof,line,sw,ST)
    for r in range(int((h-8)//gap)):
        for q in range(n):
            wx=x+w*(q+.5)/n; wy=y+11+r*gap; on=lit() if lit else False
            if shut: b+=R(wx-10,wy,5,17,shut)+R(wx+5,wy,5,17,shut)
            b+=R(wx-5,wy,10,17,'#ffd968' if on else I)
    return b
waves=lambda pts,c='#a9d2c5':''.join(A(f'M{x} {y}q8-7 16 0t16 0',s=c,w=3,e='stroke-linecap="round"') for x,y in pts)
def rowboat(x,y,k,a,c,r=0): return G(f'translate({x} {y}) rotate({r}) scale({k})',A('M-46 -8Q0 4 46 -8Q40 16 24 18H-24Q-40 16 -46 -8Z',a,I,3.4,ST)+A('M-42 0Q0 11 42 0',s=c,w=5)+A('M-46 -8Q0 4 46 -8',s=I,w=3.4))
foam=lambda y,w,n=14:f'M-10 {y}'+f'q9 {-w} 18 0t18 0'*n

def monterosso():
    b=R(0,0,W,H,'#ecd6a2')+A('M0 0H440V250Q380 330 300 316T150 372T0 440Z',SEA)+A('M440 262Q380 342 300 328T150 384T0 452',s='#6fa9a8',w=30)+A('M440 258Q380 338 300 324T150 380T0 448',s=P,w=9)+A('M440 272Q380 352 300 338T150 394T0 462',s=P,w=3,e='opacity=".7"')
    b+=waves(((30,60),(140,34),(250,70),(350,40),(70,140),(190,150),(320,150),(30,230),(130,250),(240,220),(370,220),(60,330),(180,310)))
    # the rock in the shallows, and two pedal boats
    b+=A('M300 118L322 82L350 74L372 96L392 130L372 152L330 156Z','#a08a75',I,3.2,ST)+A('M322 82L350 74L344 108L322 126L300 118Z','#c9b496')+A('M344 108L372 96L392 130L372 152L350 140Z','#7a675a')+A('M300 118L322 82L350 74L372 96L392 130L372 152L330 156Z','none',I,3.2,ST)
    for x,y,r,c in ((96,190,-28,'#d9b04c'),(222,112,18,'#b8503f')): b+=G(f'translate({x} {y}) rotate({r})',R(-26,-15,52,10,c,f'rx="5" stroke="{I}" stroke-width="2.6"')+R(-26,5,52,10,c,f'rx="5" stroke="{I}" stroke-width="2.6"')+R(-12,-11,22,22,P,f'rx="3" stroke="{I}" stroke-width="2.6"'))
    def umb(x,y,c,r=31):
        t=lambda k:(x+r*math.cos(k*math.pi/4+.2),y+r*math.sin(k*math.pi/4+.2)); o=C(x+6,y+8,r,'#c7a76c')
        o+=C(x,y,r,P,I,3)
        for k in range(0,8,2): (x1,y1),(x2,y2)=t(k),t(k+1); o+=f'<path d="M{x:.1f} {y:.1f}L{x1:.1f} {y1:.1f}A{r} {r} 0 0 1 {x2:.1f} {y2:.1f}Z" fill="{c}"/>'
        return o+C(x,y,r,'none',I,3)+C(x,y,4,P,I,2.4)
    bed=lambda x,y,c:R(x-9,y,18,40,c,f'rx="3" stroke="{I}" stroke-width="2.6"')+R(x-9,y,18,9,P,f'rx="3" stroke="{I}" stroke-width="2.6"')
    k=0
    for r,(x0,y) in enumerate(((330,424),(238,516),(56,610),(56,704))):
        x=x0-(0 if r<2 else 0)
        while x<430:
            c=('#d9783c','#2f7a62')[(k+r)%2]; b+=bed(x-20,y+14,c)+bed(x+22,y+14,c)+umb(x,y,c); x+=92; k+=1
        k+=1
    b+=umb(146,516,'#2f7a62') if 0 else ''
    b+=G('translate(132 520) rotate(-20)',R(-20,-32,40,64,'#b8503f',f'rx="3" stroke="{I}" stroke-width="2.6"')+R(-20,-20,40,8,P)+R(-20,12,40,8,P))+C(76,540,11,P,I,2.6)+A('M76 529Q68 540 76 551M76 529Q84 540 76 551',s='#22386a',w=2.4)
    out('monterosso',b,'#ecd6a2')

def vernazza():
    b=R(0,0,W,150,'#cfe3dc')+R(0,150,W,130,'#dcebe0')+R(0,280,W,200,'#f1ead2')+C(330,86,34,'#f8ecd0')
    b+=A('M0 210Q90 150 190 190T440 150V520H0Z','#7fa58a')+''.join(A(f'M{-10+k*8} {238+k*26}Q110 {190+k*26} 210 {226+k*24}T450 {190+k*26}',s='#6a9176',w=4) for k in range(7))
    # the castle on its rock
    b+=A('M-4 262L40 246H128L150 300L138 350L176 420L160 560H-4Z','#a08a75',I,3.2,ST)+A('M40 246L62 306L36 372L74 440L52 560H-4V262Z','#c9b496')+A('M128 246L150 300L138 350L176 420L160 560H120L134 440L104 372L122 306Z','#7a675a')+''.join(A(d,s=I,w=2,e='stroke-linecap="round" opacity=".5"') for d in ('M84 270L76 312','M98 330L84 372','M20 300L10 340','M60 400L52 430','M108 420L98 460'))
    b+=R(24,204,92,46,'#c4b59a',f'stroke="{I}" stroke-width="3"')+''.join(R(24+k*16,196,9,10,'#c4b59a',f'stroke="{I}" stroke-width="2.6"') for k in range(6))
    b+=R(46,108,46,100,'#d3c5a8',f'stroke="{I}" stroke-width="3"')+R(76,110,15,96,'#a99a7e')+R(40,98,58,14,'#c4b59a',f'stroke="{I}" stroke-width="3"')+''.join(R(40+k*13.2,88,8,12,'#d3c5a8',f'stroke="{I}" stroke-width="2.4"') for k in range(5))+R(62,136,8,18,I,'rx="4"')+A('M69 88V56L98 63L69 71','#b8503f',I,3,ST)
    # the houses round the harbor
    for x,y,w,c in ((128,356,48,3),(172,322,46,0),(214,350,44,5),(144,430,50,2),(192,410,46,1),(236,428,44,4)): b+=house(x,y,w,560-y,PAL[c],2,34)
    # Santa Margherita, its bell tower and dome by the water
    b+=R(304,420,150,140,'#cdbb95',f'stroke="{I}" stroke-width="3"')+A('M294 422L330 380H450V422Z','#8c3226',I,3,ST)+''.join(A(f'M{x} 520V486a12 14 0 0 1 24 0V520Z',I) for x in (366,404))
    b+=A('M286 560V252H350V560Z','#e0cfa8',I,3.2)+A('M334 253H349V559H334Z','#b9a67e')+R(280,328,76,9,'#efe2c0',f'stroke="{I}" stroke-width="2.8"')+R(280,246,76,9,'#efe2c0',f'stroke="{I}" stroke-width="2.8"')+''.join(A(f'M{x} 318V282a9 11 0 0 1 18 0V318Z',I) for x in (295,322))+A('M310 392V368a8 10 0 0 1 16 0V392Z',I)
    b+=R(296,214,44,33,'#e0cfa8',f'stroke="{I}" stroke-width="3"')+''.join(R(x,222,7,18,I,'rx="3.500"') for x in (302,315,327))+A('M292 215Q292 176 318 164Q344 176 344 215Z','#b8503f',I,3.2,ST)+A('M318 164V212M304 173Q300 196 302 213M332 173Q336 196 334 213',s=I,w=1.8,e='opacity=".6"')+A('M318 164V142M311 149H325',s=I,w=3.2)
    # the harbor
    b+=A('M0 556H440V584H0Z','#d9cda4',I,3.2)+R(0,584,W,H-584,SEA)+A(foam(588,6),s=P,w=4)
    b+=rowboat(96,640,1,'#b8503f',P)+rowboat(236,626,.9,P,'#22386a')+rowboat(352,662,1.05,'#d9b04c','#2f6b57')+rowboat(182,702,1.15,'#8fb0b4',P)+rowboat(48,728,.95,P,'#b8503f')+rowboat(318,738,1.05,'#c96f4e',P)
    b+=waves(((20,612),(150,606),(300,614),(392,612),(24,682),(258,674),(98,752),(392,712),(206,752)))
    out('vernazza',b,'#cfe3dc')

def corniglia():
    b=R(0,0,W,300,'#efc78a')+R(0,90,W,90,'#f4d8a8')+R(0,170,W,140,'#f8e6c6')+C(92,74,32,'#f8ecd0')
    b+=A('M-4 770V300Q60 226 130 214H338Q396 236 444 330V770Z','#6d9468',I,3.4,ST)
    # the village along the top
    b+=G('translate(0 -4)',house(118,166,34,60,PAL[2],1,30)+house(148,138,40,88,PAL[0],2,30)+house(184,160,36,66,PAL[5],1,30)+house(258,150,38,76,PAL[1],2,30)+house(292,170,40,56,PAL[6],2,30)+R(218,84,40,142,'#d8c9a6',f'stroke="{I}" stroke-width="3"')+A('M212 86L238 54L264 86Z','#8c3226',I,3,ST)+''.join(A(f'M{x} 122V104a5 7 0 0 1 10 0V122Z',I) for x in (225,241))+R(214,130,48,6,P,f'stroke="{I}" stroke-width="2.2"')+C(238,154,8,P,I,2.6))
    # the Lardarina, back and forth down the hill
    n=9; y0=232; dy=52; L_=74; Rr=366
    for k in range(n):
        y=y0+k*dy; a,z=(L_,Rr) if k%2 else (Rr,L_)
        if k==0: a=240
        b+=A(f'M{a} {y}L{z} {y+dy}',s=I,w=25,e='stroke-linecap="round"')
    for k in range(n):
        y=y0+k*dy; a,z=(L_,Rr) if k%2 else (Rr,L_)
        if k==0: a=240
        b+=A(f'M{a} {y}L{z} {y+dy}',s='#c96f4e',w=19,e='stroke-linecap="round"'); m=int(abs(z-a)/13)
        b+=''.join(A(f'M{a+(z-a)*(q+.5)/m:.1f} {y+dy*(q+.5)/m-8.5:.1f}v17',s='#8c3f28',w=2.4) for q in range(m))
    # olives and vines in the bends
    def olive(x,y,k=1): return G(f'translate({x} {y}) scale({k})',A('M0 0Q-5 -12 1 -24',s='#5a4433',w=6,e='stroke-linecap="round"')+A('M-22 -24Q-27 -40 -12 -43Q-6 -56 9 -48Q26 -46 22 -30Q14 -18 -2 -21Q-14 -16 -22 -24Z','#9cb58e',I,2.8,ST)+''.join(A(f'M{q} {w}l5 -4',s='#5f8a63',w=2.6,e='stroke-linecap="round"') for q,w in ((-19,-30),(-10,-37),(-1,-46),(8,-41),(13,-31),(0,-30),(-9,-26))))
    for x,y,k in ((34,340,.8),(412,392,.85),(34,444,.95),(410,496,.95),(32,556,1),(412,602,1),(34,664,1),(150,356,.62),(306,404,.62),(140,460,.62),(306,508,.62),(140,564,.62),(306,612,.62),(140,668,.62)): b+=olive(x,y,k)
    # the railway at the bottom, with the sea beyond the wall
    b+=A('M0 716H440V770H0Z','#d9cda4',I,3.2)+A('M0 736H440M0 754H440',s=I,w=3.4)+''.join(R(x,730,6,31,'#7a5a42') for x in range(8,440,24))+A('M0 736H440M0 754H440',s='#8b95a8',w=2)
    out('corniglia',b,'#f8e6c6')

def manarola():
    rnd=random.Random(4); lit=lambda:rnd.random()<.72; N_='#131c3a'
    b=R(0,0,W,H,N_)+R(0,150,W,150,'#18244a')+R(0,300,W,200,'#1d2c57')+''.join(C(rnd.uniform(6,434),rnd.uniform(6,170),rnd.choice((1.3,1.8,2.4)),P) for _ in range(46))
    # the hill of the three crosses, with its figures drawn in lights
    b+=A('M-4 330Q90 180 210 138Q330 170 444 296V560H-4Z','#22315c',I,3)
    def lights(d,c,k=1): return A(d,s=c,w=7,e=f'{ST} opacity=".25"')+A(d,s=c,w=3.6,e=f'{ST} stroke-dasharray="0.1 6.500"')
    b+=''.join(lights(f'M{x} {y}v-28M{x-9} {y-19}h18','#fff3c4') for x,y in ((178,128),(212,116),(246,126)))
    man=lambda x,y,c:lights(f'M{x-14} {y}L{x-9} {y-30}Q{x} {y-40} {x+9} {y-30}L{x+14} {y}Z',c)+lights(f'M{x-6} {y-44}a6.500 6.500 0 1 0 12.500 0a6.500 6.500 0 1 0 -12.500 0','#fff3c4')
    sheep=lambda x,y:lights(f'M{x-15} {y-6}q-3 -12 9 -12q8 -7 15 0q11 0 8 11q-3 7 -10 6h-14q-6 1 -8 -5ZM{x-7} {y}v9M{x+7} {y}v9','#fffaf0')
    b+=lights('M180 240L213 214L246 240V268H180Z','#ffc24a')+man(197,268,'#8fd0ff')+man(229,268,'#ff9a7a')+man(126,268,'#ffd968')+man(304,258,'#a9e2c5')+man(338,276,'#ff9a7a')+sheep(158,290)+sheep(270,290)+sheep(92,300)+sheep(374,310)
    b+=lights('M213 160l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1ZM228 160Q268 138 308 160','#ffe27a')
    # the houses, piled up on their rock
    hs=[(150,344,48,2),(196,324,46,1),(240,340,46,0),(284,360,46,5),(108,392,48,0),(154,406,48,4),(200,390,46,6),(244,404,48,1),(290,418,46,2),(334,408,46,3),(74,450,48,1),(120,462,48,2),(166,470,48,3),(212,458,48,0),(258,470,48,5),(304,480,46,4),(350,470,48,1)]
    dim={0:'#a5873f',1:'#8a4038',2:'#b3ab98',3:'#a26c4b',4:'#66828a',5:'#a5736b',6:'#ad966a'}
    for x,y,w,c in hs: b+=house(x,y,w,600-y,dim[c],2,30,lit,'#5e2a28',11,'#0e1530','#24504a',2.8)
    b+=A('M30 640L50 556L74 540L120 548L170 536L230 548L290 540L340 550L398 538L420 580L432 640Z','#4a4350','#0e1530',3.2,ST)+''.join(A(d,s='#6b6270',w=3,e='stroke-linecap="round"') for d in ('M84 560L72 600','M150 556L138 604','M218 562L228 606','M288 556L276 600','M352 562L364 604','M112 576L104 612','M320 580L312 616'))
    # the sea, with the lights in it
    b+=R(0,626,W,H-626,'#16294a')+A(foam(630,5),s='#6f86b0',w=3)
    for _ in range(54): x=rnd.gauss(220,92); y=rnd.uniform(644,764); b+=A(f'M{x:.0f} {y:.0f}h{rnd.uniform(8,26):.0f}',s=rnd.choice(('#ffd968','#ffd968','#d9925c','#8fd0ff')),w=3,e='stroke-linecap="round" opacity=".7"')
    out('manarola',b,N_)

def riomaggiore():
    b=R(0,0,W,H,'#e59a72')+R(0,120,W,110,'#ecb083')+R(0,230,W,110,'#f2c79a')+R(0,340,W,200,'#f7dcb6')+C(104,104,44,'#fbeccb')
    b+=A('M-4 262Q70 176 160 196T300 170T444 226V620H-4Z','#7fa58a',I,3.2)+''.join(A(f'M-4 {288+k*24}Q70 {204+k*24} 160 {222+k*24}T300 {196+k*24}T444 {252+k*24}',s='#6a9176',w=4.5) for k in range(12))
    b+=house(176,300,30,70,PAL[6],1,32)+house(204,284,32,90,PAL[7],1,32)+house(234,306,30,70,PAL[4],1,32)+R(206,226,24,60,'#d8c9a6',f'stroke="{I}" stroke-width="3"')+A('M200 228L218 200L236 228Z','#8c3226',I,3,ST)+A('M213 252V240a5 7 0 0 1 10 0V252Z',I)
    b+=A('M150 374Q220 346 290 374V620H150Z','#6a9176',I,3)
    # two walls of tall houses coming down to the ramp
    left=[(-22,236,62,3),(38,282,54,0),(90,338,46,5),(134,398,40,2)]; right=[(400,214,62,6),(348,262,54,1),(304,322,46,2),(266,388,40,0)]
    for (x,y,w,c),(x2,y2,w2,c2),yb in reversed(list(zip(left,right,(640,624,604,580)))): b+=house(x,y,w,yb-y,PAL[c],2 if w>44 else 1,40)+house(x2,y2,w2,yb-y2,PAL[c2],2 if w2>44 else 1,40)
    # washing across the lane
    for y,sag,x1,x2,cs in ((420,13,174,266,('#b8503f',P,'#22386a')),(488,13,174,266,(P,'#d9b04c','#8fb0b4'))):
        b+=A(f'M{x1} {y}Q{(x1+x2)/2} {y+sag*2} {x2} {y}',s=I,w=2.4)
        for k,c in enumerate(cs):
            t=(k+1)/(len(cs)+1); x=x1+(x2-x1)*t; yy=y+4*sag*t*(1-t); b+=(A(f'M{x-12:.0f} {yy:.0f}h24v26h-24Z',c,I,2.4) if k%2 else A(f'M{x-13:.0f} {yy:.0f}h26l4 9-7 3v16h-20v-16l-7-3Z',c,I,2.4,ST))
    # rocks, and the ramp with the boats pulled up
    b+=A('M-4 610L46 598L104 580L150 566V700H-4Z','#a08a75',I,3.2,ST)+A('M444 604L396 594L340 578L290 562V700H444Z','#7a675a',I,3.2,ST)+A('M-4 610L46 598L62 640L40 700H-4Z','#c9b496')+A('M152 566H288L372 700H72Z','#d9cda4',I,3.2,ST)+''.join(A(f'M{152-k*20} {592+k*26}H{288+k*20}',s='#b9a878',w=2.6) for k in range(4))
    b+=rowboat(196,588,.5,'#b8503f',P,-6)+rowboat(252,594,.52,P,'#22386a',5)+rowboat(170,622,.68,'#d9b04c','#2f6b57',-5)+rowboat(262,630,.72,'#8fb0b4',P,4)+rowboat(148,668,.92,P,'#b8503f',-4)+rowboat(278,676,.95,'#c96f4e',P,4)
    b+=R(0,700,W,80,SEA)+A(foam(702,7),s=I,w=8)+A(foam(700,7),s=P,w=5)+waves(((30,730),(130,742),(230,728),(330,744),(394,726),(70,760),(280,762)))
    out('riomaggiore',b,'#e59a72')

def levanto():
    # Sant'Andrea: the rose window, on white marble and green serpentine
    g,w_='#3f6d5d','#f1ead8'; cx,cy=W/2,H/2; rnd=random.Random(3); b=''
    for k in range(25):
        y=k*30.8; c=g if k%2 else w_; b+=R(0,y,W,31.8,c); x=-rnd.uniform(0,60)
        while x<W: x+=rnd.uniform(58,104); b+=A(f'M{x:.0f} {y:.1f}v30.8',s='#d6cbb0' if c==w_ else '#335a4d',w=2.4)
        if c==g: b+=''.join(A(f'M{rnd.uniform(0,420):.0f} {y+rnd.uniform(6,26):.0f}q10 {rnd.uniform(-5,5):.0f} 24 0',s='#5d8c7b',w=1.8,e='opacity=".7"') for _ in range(4))
    ring=lambda q,f,sw=3:C(cx,cy,q,f,I,sw); at=lambda t,q:(cx+q*math.sin(t),cy-q*math.cos(t))
    b+=ring(196,'#e2d7bb',3.6)+ring(186,w_)
    b+=''.join(G(f'translate({at(k*math.pi/14,176)[0]:.1f} {at(k*math.pi/14,176)[1]:.1f}) rotate({k*180/14:.1f})',A('M0 -7Q9 -7 9 1Q5 7 0 7Q-5 7 -9 1Q-9 -7 0 -7Z',('#c9774f',g)[k%2],I,2)) for k in range(28))
    b+=ring(166,'#e2d7bb')+ring(158,'#1b2a4a')
    # glass between the spokes, then fourteen little columns, plain and twisted by turns, under round arches
    n=14; glass=('#2f5f9e','#b23a2c','#d9b04c','#4f8a6b')
    for k in range(n):
        t0,t1=(k)*2*math.pi/n,(k+1)*2*math.pi/n; tm=(t0+t1)/2; (x0,y0),(x1,y1),(x2,y2),(x3,y3)=at(t0,48),at(t0,112),at(t1,112),at(t1,48)
        b+=A(f'M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}A26 26 0 0 1 {x2:.1f} {y2:.1f}L{x3:.1f} {y3:.1f}Z',glass[(k%7)%4 if k%7<4 else (k%7-3)],I,2)
        x,y=at(t0,143); b+=C(x,y,11.5,glass[(k+1)%4],I,2)+C(x,y,11.5,'none',w_,5)+C(x,y,14.5,'none',I,1.8)+C(x,y,8.6,'none',I,1.8)
        b+=G(f'translate({x:.1f} {y:.1f}) rotate({k*360/n:.1f})',A('M0 -8V8M-8 0H8' if k%2 else 'M-6 -6L6 6M6 -6L-6 6',s=w_,w=2.4))
    for k in range(n):
        t0,t1=k*2*math.pi/n,(k+1)*2*math.pi/n; (x1,y1),(x2,y2)=at(t0,112),at(t1,112)
        for q,c in ((10,I),(5.4,w_)): b+=A(f'M{x1:.1f} {y1:.1f}A26 26 0 0 1 {x2:.1f} {y2:.1f}',s=c,w=q)
    for k in range(n):
        tw=''.join(A(f'M-5 {-58-j*8}L5 {-63-j*8}',s=I,w=2) for j in range(6)) if k%2 else A('M-1.500 -56V-104',s='#cfc3a4',w=2)
        b+=G(f'translate({cx} {cy}) rotate({k*360/n:.2f})',R(-5,-108,10,62,w_,f'stroke="{I}" stroke-width="2.2"')+tw+R(-9,-116,18,9,w_,f'rx="2" stroke="{I}" stroke-width="2.2"')+R(-8,-52,16,7,w_,f'rx="2" stroke="{I}" stroke-width="2.2"'))
    b+=ring(48,w_)+ring(38,g)+''.join(G(f'rotate({k*45} {cx} {cy})',A(f'M{cx} {cy-7}Q{cx-9} {cy-20} {cx} {cy-32}Q{cx+9} {cy-20} {cx} {cy-7}Z','#d9b04c' if k%2 else w_,I,2)) for k in range(8))+C(cx,cy,8,'#b23a2c',I,2.2)
    # a row of small hanging arches, above and, turned round, below
    fr=R(0,-4,W,42,'#e2d7bb',f'stroke="{I}" stroke-width="3"')+''.join(A(f'M{-4+k*32} 38V58a16 16 0 0 1 32 0V38Z','#e2d7bb') for k in range(0))
    fr+=A('M-4 38V66'+''.join(f'h6a10 14 0 0 1 20 0h6' for _ in range(14))+'V38Z','#f1ead8',I,3,ST)+''.join(A(f'M{12+k*44} 17l10 -10 10 10-10 10z',('#c9774f',g)[k%2],I,2) for k in range(10))
    out('levanto',b+fr+G(f'rotate(180 {cx} {cy})',fr),w_)
# ───────── along the whole coast: Genova, Camogli and Portofino, then Cervo, Sanremo and Dolceacqua in the west ─────────
sky=lambda *cs:''.join(R(0,y,W,h,c) for y,h,c in cs); stk=lambda w=3:f'stroke="{I}" stroke-width="{w}" stroke-linejoin="round"'
def genova():
    rnd=random.Random(12); b=sky((0,110,'#d97f5c'),(110,100,'#e59a72'),(210,100,'#efb685'),(310,300,'#f7d9a8'))+C(334,232,46,'#fbeccb')
    # the city, climbing its hills round the port
    b+=A('M-4 330Q80 250 190 282T444 232V620H-4Z','#8fa58a',I,3)
    for r,(y,k) in enumerate(((322,.62),(366,.74),(418,.88),(476,1))):
        x=-8
        while x<444:
            w=rnd.uniform(26,42)*k; h=rnd.uniform(44,74)*k; yy=y+rnd.uniform(-10,10)*k-(14*k if x>280 else 0); b+=house(x,yy,w,170,rnd.choice(PAL),2 if w>28 else 1,26*k+4,None,'#8c3226',8*k+2,I,None,2.4); x+=w
    b+=R(330,300,30,60,'#d8c9a6',stk())+A('M324 302Q326 276 345 268Q364 276 366 302Z','#4f8a78',I,3)+A('M345 268V252',s=I,w=3)
    b+=R(0,560,W,24,'#cdbb95',stk())+R(0,584,W,190,SEA)
    # the rock and the Lanterna, one square tower standing on another
    b+=A('M-4 640L20 596L58 586L74 566H214L228 590L262 604L276 648L300 690V750H-4Z','#a08a75',I,3.2,ST)+A('M-4 640L20 596L58 586L74 566H112L96 610L118 650L104 690V750H-4Z','#c9b496')+A('M214 566L228 590L262 604L276 648L300 690V750H214V690L232 646L204 610Z','#7a675a')+A('M-4 640L20 596L58 586L74 566H214L228 590L262 604L276 648L300 690','none',I,3.2,ST)
    b+=R(84,520,120,48,'#d3c5a8',stk())+''.join(A(f'M{x} 568V548a9 10 0 0 1 18 0V568Z',I) for x in (98,135,172))
    b+=A('M98 520L106 304H182L190 520Z','#efe4c6',I,3.4)+A('M160 306H180L188 518H164Z','#cdbb95')+A('M98 520L106 304H182L190 520Z','none',I,3.4)
    b+=R(94,286,100,18,'#e2d7bb',stk())+''.join(R(97+k*13.2,276,8,11,'#efe4c6',stk(2.4)) for k in range(8))+''.join(R(100+k*11,304,6,8,'#cdbb95',stk(2)) for k in range(8))
    b+=A('M112 286L118 142H170L176 286Z','#efe4c6',I,3.4)+A('M154 144H168L174 284H157Z','#cdbb95')+A('M112 286L118 142H170L176 286Z','none',I,3.4)+R(108,126,72,16,'#e2d7bb',stk())+''.join(R(110.500+k*12.400,117,7.5,10,'#efe4c6',stk(2.4)) for k in range(6))
    b+=A('M144 82L-20 20V-20H60ZM144 82L460 6V96Z','#fff3c4','none',0,'opacity=".5"')+R(126,96,36,21,'#e2d7bb',stk())+R(129,66,30,30,'#ffe27a',stk())+A('M139 66V96M149 66V96',s=I,w=2.2)+A('M124 67Q128 46 144 42Q160 46 164 67Z','#4f8a78',I,3)+A('M144 42V24',s=I,w=3)
    b+=A('M120 344H168V384Q166 412 144 422Q122 412 120 384Z',P,I,3)+R(139,346,10,72,'#b23a2c')+R(122,372,44,10,'#b23a2c')+A('M120 344H168V384Q166 412 144 422Q122 412 120 384Z','none',I,3)
    b+=''.join(R(x,y,8,18,I,'rx="4"') for x,y in ((140,176),(140,226),(140,452),(140,484)))
    # a galleon coming in under the cross of Saint George
    sh=A('M-86 0Q-78 40 -52 48H58Q80 36 92 -14L64 -6H-58Z','#8a5a38',I,4,ST)+A('M-80 14H82M-72 28H76',s='#d9b04c',w=4)+''.join(R(x,16,9,8,I) for x in (-52,-28,-4,20,44))+A('M-48 -2V-112M4 -4V-140M52 -6V-104',s=I,w=5)+A('M-86 0L-128 -34',s=I,w=4)
    sail=lambda x,y,w,h:A(f'M{x-w} {y}H{x+w}Q{x+w+9} {y+h/2} {x+w-2} {y+h}Q{x} {y+h-9} {x-w+2} {y+h}Q{x-w+11} {y+h/2} {x-w} {y}Z',P,I,3.4,ST)
    sh+=sail(-48,-104,22,36)+sail(-48,-62,27,42)+sail(4,-132,25,44)+sail(4,-82,33,54)+sail(52,-96,20,34)+sail(52,-56,24,38)+R(-3,-70,14,30,'#b23a2c')+R(-16,-62,40,12,'#b23a2c')+''.join(A(f'M{x} {y}h24l-6 6 6 6h-24Z',P,I,2.4,ST)+R(x+7,y,4,12,'#b23a2c')+R(x,y+4,20,4,'#b23a2c') for x,y in ((4,-158),(-48,-128)))
    b+=G('translate(314 664) scale(.98)',sh)+A(foam(712,8)+'V790H-10Z','#2d5f63')+A(foam(712,8),s=P,w=5)+waves(((30,738),(140,748),(250,734),(360,750),(392,606),(212,712)))
    out('genova',b,'#f7d9a8')

def camogli():
    b=sky((0,140,'#bcdcd8'),(140,140,'#d3e8dd'),(280,300,'#e9f0dc'))+C(74,84,34,'#fbeccb')+A('M-4 250Q120 160 250 130T444 40V500H-4Z','#6d9468',I,3)+''.join(A(f'M{x} {y}q10-22 24-8q14-10 20 8z','#5f8a63',I,2.2) for x,y in ((150,170),(210,150),(280,126),(350,96),(60,222)))
    # the sea front: tall houses with everything painted on
    for k,(x,w,t,c,n) in enumerate(((164,50,196,2,2),(214,46,164,0,2),(260,52,182,5,2),(312,46,140,3,2),(358,50,160,1,2),(408,48,120,6,2))):
        b+=R(x,t,w,520-t,PAL[c],stk())+R(x-3,t-9,w+6,10,'#8c3226',stk(2.6)); fl=int((500-t)//46)
        for r in range(fl):
            y=t+13+r*46; b+=R(x+1.5,y+31,w-3,5,'#f0dfba' if c!=2 else '#d9b04c')
            for q in range(n):
                wx=x+w*(q+.5)/n; b+=(A(f'M{wx-11:.1f} {y-2}L{wx:.1f} {y-9}L{wx+11:.1f} {y-2}Z','#f0dfba',I,1.8) if (r+k)%2 else R(wx-11,y-6,22,5,'#f0dfba',stk(1.8)))+R(wx-9,y,18,25,SH,stk(2))+A(f'M{wx:.1f} {y}v25M{wx-6:.1f} {y+6}h4M{wx-6:.1f} {y+12}h4M{wx-6:.1f} {y+18}h4M{wx+2:.1f} {y+6}h4M{wx+2:.1f} {y+12}h4M{wx+2:.1f} {y+18}h4',s='#173d33',w=1.8)
        b+=''.join(A(f'M{x+w*(q+.5)/2-8:.1f} 520V500a8 9 0 0 1 16 0V520Z',I) for q in range(2))
    b+=R(150,518,300,12,'#e2cfa6',stk())
    # the beach, all pebbles
    rnd=random.Random(9); b+=A('M120 530H444V690H96Z','#cfc3a4',I,3)+''.join(f'<ellipse cx="{rnd.uniform(150,436):.0f}" cy="{rnd.uniform(538,606):.0f}" rx="{rnd.uniform(3,7):.1f}" ry="{rnd.uniform(2.4,4.4):.1f}" fill="{rnd.choice(["#a89c84","#8d8577","#e9dfc6","#b9a98a","#9aa6a4"])}"/>' for _ in range(110))
    b+=rowboat(300,566,.62,'#b8503f',P,-4)+rowboat(372,582,.66,'#8fb0b4',P,5)+rowboat(226,584,.62,P,'#22386a',-3)
    # the rock they call the Island: the basilica and Castel Dragone
    b+=A('M-4 470H150L172 516L160 552L186 598L168 640L190 690H-4Z','#a08a75',I,3.2,ST)+A('M-4 470H54L36 520L62 566L38 616L60 690H-4Z','#c9b496')+A('M118 470H150L172 516L160 552L186 598L168 640L190 690H128L142 640L112 596L134 548L106 512Z','#7a675a')+''.join(A(d,s=I,w=2.2,e='stroke-linecap="round" opacity=".5"') for d in ('M20 490L8 520','M78 488L66 516','M88 540L74 572','M24 580L12 612','M96 610L84 644','M150 520L138 548','M160 600L148 628'))
    b+=R(104,356,48,116,'#c4b59a',stk())+R(134,358,17,113,'#a5957a')+R(98,346,60,14,'#c4b59a',stk())+''.join(R(98+k*13.2,336,8,11,'#d3c5a8',stk(2.2)) for k in range(5))+R(116,392,8,18,I,'rx="4"')+A('M128 336V308L152 314L128 321','#b8503f',I,3,ST)
    b+=R(-4,372,104,100,'#efe4c6',stk())+A('M-8 374L48 334L106 374Z','#efe4c6',I,3.2,ST)+C(48,358,7,I)+R(-4,384,104,8,'#d9b04c',stk(2.2))+''.join(R(x,394,9,76,P,stk(2.4)) for x in (2,26,62,86))+A('M38 470V430a10 12 0 0 1 21 0V470Z','#8c3226',I,2.6)+C(48,406,8,I)+R(8,300,28,48,'#e0cfa8',stk())+A('M4 302Q8 282 22 276Q36 282 40 302Z','#4f8a78',I,3)+A('M16 336V320a6 7 0 0 1 12 0V336Z',I)+A('M22 276V260M16 266H28',s=I,w=3)
    b+=A('M-10 668Q60 640 130 654T270 640T450 628V780H-10Z',SEA,I,3.2)+A('M-10 666Q60 638 130 652T270 638T450 626',s=P,w=7)+waves(((20,700),(120,684),(214,676),(330,664),(396,690),(60,744),(180,726),(290,712),(380,748)))+G('translate(282 736) scale(.72)',f'<g {stk(4)}>'+A('M4 0V-70',s=I,w=4)+A('M8 -68C40 -50 48 -26 50 -8H8z',P)+A('M0 -60C-22 -40 -28 -22 -30 -8H0z','#d9b04c')+A('M-52 0H56L42 24H-38z','#b8503f')+'</g>')
    out('camogli',b,'#bcdcd8')

def portofino():
    em='#2f8076'; b=sky((0,90,'#cfe3dc'),(90,120,'#e3eedd'),(210,100,'#f3ecd2'))
    b+=A('M-4 230Q70 96 190 120T444 60V470H-4Z','#4f7d57',I,3.2)
    rnd=random.Random(2)
    for x,y in ((26,226),(60,196),(96,168),(140,150),(186,156),(230,168),(282,150),(410,124),(384,152),(338,176),(250,206),(150,196),(100,216),(200,204),(300,204),(420,190),(40,262),(360,222)): b+=G(f'translate({x} {y}) scale({rnd.uniform(.85,1.15):.2f})',A('M1 8V20',s='#5a4433',w=4.500)+A('M-19 8Q-26 -5 -13 -9Q-9 -22 3 -16Q17 -20 18 -7Q28 0 18 8Q0 13 -19 8Z',rnd.choice(('#5f8f63','#6d9b66','#558459')),I,2.4,ST)+A('M-10 -2Q-5 -9 2 -7',s='#8fb58a',w=2.6,e='stroke-linecap="round"'))
    # Castello Brown above, San Giorgio on the ridge
    b+=R(298,84,78,48,'#cdbb95',stk())+R(322,56,36,60,'#d8c9a6',stk())+''.join(R(320+k*11.5,47,7,10,'#d8c9a6',stk(2.2)) for k in range(4))+''.join(R(296+k*0+q,76,7,9,'#cdbb95',stk(2.2)) for k,q in enumerate((0,12,66,76)))+R(336,76,8,15,I,'rx="4"')+''.join(R(x,102,7,12,I) for x in (306,364))
    b+=R(66,132,70,52,'#e2b84e',stk())+A('M60 134L101 106L142 134Z','#e2b84e',I,3,ST)+A('M94 184V160a8 9 0 0 1 16 0V184Z','#8c3226',I,2.4)+C(102,142,6,I)+R(140,96,24,88,'#e9c86a',stk())+A('M136 98L152 74L168 98Z','#8c3226',I,3,ST)+A('M147 122V108a5 6 0 0 1 10 0V122Z',I)
    # the houses, standing in a ring round the little square and the water
    cx,cy=220,560; pts=[]
    for k in range(13):
        t=math.pi+(k+.5)*math.pi/13; pts.append((cx+226*math.cos(t),cy+190*math.sin(t),k))
    for x,y,k in sorted(pts,key=lambda q:q[1]):
        h=104+(k*37%5)*7; w=42; b+=house(x-w/2,y-h+6,w,h,PAL[(k*3+1)%8],2,32)+A(f'M{x-7:.0f} {y+6:.0f}v-15a7 8 0 0 1 14 0v15z',I)
    el=lambda q,r,f,sw=0:f'<ellipse cx="{cx}" cy="{cy+4}" rx="{q}" ry="{r}" fill="{f}"'+(f' stroke="{I}" stroke-width="{sw}"' if sw else '')+'/>'
    b+=f'<clipPath id="q"><rect y="0" width="{W}" height="{H}"/></clipPath>'+el(236,196,'#e2cfa6',3.2)+R(-10,cy,W+20,H-cy,'#e2cfa6')+el(192,152,em,3.2)+R(28,cy,384,H-cy,em)+A(f'M28 {cy}V{H}M412 {cy}V{H}',s=I,w=3.2)+R(-4,cy-1,30.4,H-cy+4,'#e2cfa6')+R(413.6,cy-1,30,H-cy+4,'#e2cfa6')
    for x,y,c in ((112,470,'#d9783c'),(162,440,'#f3ead3'),(220,428,'#d9783c'),(278,440,'#f3ead3'),(328,470,'#d9783c')): b+=A(f'M{x-14} {y-13}q14 -13 28 0z',c,I,2.4)+A(f'M{x} {y-13}v14',s=I,w=2.6)
    # everything afloat
    def yacht(x,y,k,r,c): return G(f'translate({x} {y}) rotate({r}) scale({k})',A('M0 -34Q15 -10 12 28H-12Q-15 -10 0 -34Z',P,I,3,ST)+A('M0 -20Q8 -6 7 18H-7Q-8 -6 0 -20Z',c,I,2.4)+A('M0 -6V34',s=I,w=2.4))
    for x,y,k,r,c in ((92,520,.8,62,'#b8503f'),(132,478,.8,34,'#22386a'),(180,456,.8,12,'#d9b04c'),(258,456,.8,-12,'#b8503f'),(308,478,.8,-34,'#8fb0b4'),(348,520,.8,-62,'#22386a'),(66,590,.85,90,'#d9b04c'),(66,640,.85,90,'#8fb0b4'),(66,692,.85,90,'#b8503f'),(374,590,.85,-90,'#8fb0b4'),(374,640,.85,-90,'#b8503f'),(374,692,.85,-90,'#d9b04c')): b+=yacht(x,y,k,r,c)
    b+=rowboat(196,540,.6,'#b8503f',P,-8)+rowboat(262,574,.66,'#8fb0b4',P,6)+rowboat(168,606,.7,P,'#22386a',4)
    b+=G('translate(224 712) scale(1.02)',f'<g {stk(4)}>'+A('M4 0V-86',s=I,w=4)+A('M8 -84C44 -62 52 -30 54 -8H8z',P)+A('M0 -76C-26 -50 -32 -26 -34 -8H0z','#d9b04c')+A('M-56 0H62L46 26H-40z','#22386a')+A('M-50 9H55',s=P,w=4)+'</g>')+waves(((150,560),(214,500),(284,520),(110,560),(300,620),(120,720),(300,730),(150,756),(268,762),(120,650)),'#8fd0bf')
    out('portofino',b,'#cfe3dc')

def cervo():
    b=sky((0,120,'#f2c79a'),(120,110,'#f6d7ae'),(230,250,'#fae8cb'))+C(84,86,38,'#fbf0d6')+A('M-4 300Q60 236 130 226H330Q400 250 444 320V560H-4Z','#8fa58a',I,3)
    # the church of the coral fishers: a tall front, curved inward, in pink and green
    pk,gn,cr='#e3a48f','#8fb79c','#f6ecd6'
    b+=R(326,118,40,230,pk,stk())+R(320,176,52,8,cr,stk(2.4))+A('M322 120Q324 92 346 80Q368 92 370 120Z',gn,I,3)+A('M346 80V60M339 68H353',s=I,w=3)+A('M336 164V142a10 11 0 0 1 20 0V164Z',I)+A('M336 226V204a10 11 0 0 1 20 0V226Z',I)
    b+=A('M130 290V150Q220 168 310 150V290Z',pk,I,3.2)+A('M122 152Q220 172 318 152V138Q220 158 122 138Z',cr,I,3,ST)+A('M150 141Q156 104 184 96Q196 66 220 60Q244 66 256 96Q284 104 290 141Q220 156 150 141Z',pk,I,3.2,ST)+A('M150 141Q156 104 184 96Q196 66 220 60Q244 66 256 96Q284 104 290 141',s=cr,w=5)+A('M150 141Q156 104 184 96Q196 66 220 60Q244 66 256 96Q284 104 290 141',s=I,w=2)+A('M220 60V38M212 46H228',s=I,w=3.2)
    b+=C(220,112,16,cr,I,2.6)+C(220,112,9,I)+''.join(A(f'M{x} {y}V288h11V{y+q}Z',cr,I,2.4) for x,y,q in ((140,158,1),(176,162,1),(253,163,-1),(289,160,-1)))+A('M200 290V214Q202 192 220 188Q238 192 240 214V290Z',gn,I,3)+A('M208 290V222Q210 204 220 200Q230 204 232 222V290Z','#8c3226',I,2.4)+''.join(A(f'M{x-8} {y+28}V{y+8}a8 9 0 0 1 16 0V{y+28}Z',gn,I,2.4) for x,y in ((164,184),(276,184)))+''.join(R(x-7,240,14,26,gn,stk(2.4)) for x in (164,276))
    b+=''.join(R(108-k*7,288+k*7,224+k*14,8,'#e2cfa6',stk(2.4)) for k in range(3))
    # the village coming down in steps
    for x,y,w,c in ((20,300,46,2),(66,316,44,3),(330,312,44,0),(374,296,50,5),(110,322,46,0),(156,316,42,6),(198,324,44,5),(242,316,44,2),(286,326,44,3),(-6,356,44,5),(38,366,46,0),(84,372,44,1),(128,368,46,2),(174,376,46,3),(220,368,44,0),(264,378,46,6),(310,368,44,1),(354,360,46,2),(400,350,46,3)): b+=house(x,y,w,480-y,PAL[c],2,34)
    b+=A('M-4 452L40 444L110 456L190 446L270 458L350 446L444 454V520H-4Z','#a08a75',I,3.2,ST)+''.join(A(f'M{x} 462l-10 26',s=I,w=2.2,e='opacity=".5" stroke-linecap="round"') for x in range(30,440,46))
    # under the water: the red coral that paid for it
    b+=A(foam(492,8)+'V790H-10Z',SEA,I,3.2)+R(0,600,W,180,'#275459')+R(0,690,W,90,'#204749')+A(foam(490,8),s=P,w=5)
    rnd=random.Random(21)
    def coral(x,y,a,l,w): 
        if l<11: return C(x,y,w*.75,'#d9493a')
        x2,y2=x+l*math.sin(a),y-l*math.cos(a); o=A(f'M{x:.1f} {y:.1f}L{x2:.1f} {y2:.1f}',s='#d9493a',w=w,e='stroke-linecap="round"')
        return o+coral(x2,y2,a-rnd.uniform(.25,.6),l*rnd.uniform(.7,.84),w*.8)+coral(x2,y2,a+rnd.uniform(.25,.6),l*rnd.uniform(.7,.84),w*.8)
    for x,y,a,l,w in ((70,772,-.1,46,13),(214,776,.08,54,15),(362,772,.05,48,13)): st=rnd.getstate(); g=coral(x,y,a,l,w); b+=f'<g stroke="{I}">'+g.replace('stroke="#d9493a" stroke-width="',f'stroke="{I}" data-w="').replace('data-w="','stroke-width="').replace('fill="#d9493a"',f'fill="{I}"') .replace('stroke-width="13"','stroke-width="13"')+'</g>' if 0 else g
    fish=lambda x,y,k,c,c2:G(f'translate({x} {y}) scale({k} {abs(k)})',A('M-24 0Q-6 -18 20 -4L34 -14L30 0L34 14L20 4Q-6 18 -24 0Z',c,I,2.6,ST)+A('M-6 -11Q0 0 -6 11M6 -10Q11 0 6 10',s=c2,w=3.6)+C(-14,-3,2.4,I))
    b+=fish(130,560,1,'#d9b04c',P)+fish(318,548,-1,'#8fb0b4','#22386a')+fish(276,606,.8,'#e8a07c',P)+fish(54,612,-.8,'#d9b04c',P)+fish(150,640,.7,'#8fb0b4','#22386a')+fish(392,614,.75,'#d9b04c',P)+''.join(C(x,y,q,'none','#a9d2c5',2.2) for x,y,q in ((96,540,4),(102,526,3),(356,526,4),(362,514,2.6),(238,570,3.4),(232,556,2.4)))
    out('cervo',b,'#f2c79a')

def sanremo():
    b=sky((0,200,'#7fb3b4'),(200,170,'#9cc7c0'),(370,200,'#c3ddcc'))+C(72,92,34,'#fbeccb')+''.join(A(f'M{x} {y}q4-16 22-12q8-16 28-6q20-4 20 18z',P) for x,y in ((346,120),(20,214),(330,262)))
    rd,cr,gn,bl,go='#b8503f','#f3ead3','#2f7a62','#2f5f9e','#d9a945'; cx=220
    cid=[0]
    def onion(x,y,r,cs,h=1.5):
        cid[0]+=1; n=f'o{cid[0]}'; d=f'M{x-r*.62:.1f} {y}C{x-r*1.42:.1f} {y-r*.55:.1f} {x-r*1.02:.1f} {y-r*1.18:.1f} {x-r*.36:.1f} {y-r*1.5:.1f}Q{x-r*.08:.1f} {y-r*1.66:.1f} {x} {y-r*2.05:.1f}Q{x+r*.08:.1f} {y-r*1.66:.1f} {x+r*.36:.1f} {y-r*1.5:.1f}C{x+r*1.02:.1f} {y-r*1.18:.1f} {x+r*1.42:.1f} {y-r*.55:.1f} {x+r*.62:.1f} {y}Z'
        o=f'<clipPath id="{n}"><path d="{d}"/></clipPath><g clip-path="url(#{n})">'+R(x-r*1.4,y-r*2.1,r*2.8,r*2.1,cs[0]); q=r*.36
        for a in range(8):
            for c in range(-4,5):
                xx=x+c*q+(q/2 if a%2 else 0); yy=y-r*1.95+a*q*.82; o+=A(f'M{xx-q/2:.1f} {yy:.1f}h{q:.1f}v{q*.5:.1f}a{q/2:.1f} {q/2:.1f} 0 0 1 {-q:.1f} 0z',cs[(a+c)%len(cs)],I,1.6)
        o+='</g>'+A(d,'none',I,3.2,ST); t=y-r*2.05
        return o+A(f'M{x} {t+2:.1f}V{t-r*.62:.1f}M{x-r*.2:.1f} {t-r*.4:.1f}H{x+r*.2:.1f}M{x-r*.1:.1f} {t-r*.52:.1f}H{x+r*.1:.1f}M{x-r*.13:.1f} {t-r*.2:.1f}L{x+r*.13:.1f} {t-r*.12:.1f}',s=I,w=5.4)+A(f'M{x} {t+2:.1f}V{t-r*.62:.1f}M{x-r*.2:.1f} {t-r*.4:.1f}H{x+r*.2:.1f}M{x-r*.1:.1f} {t-r*.52:.1f}H{x+r*.1:.1f}M{x-r*.13:.1f} {t-r*.2:.1f}L{x+r*.13:.1f} {t-r*.12:.1f}',s=go,w=2.4)
    def drum(x,y,w,h,n): return R(x-w/2,y,w,h,cr,stk())+R(x-w/2-4,y-5,w+8,8,rd,stk(2.6))+''.join(A(f'M{x-w/2+w*(k+.5)/n-4:.1f} {y+h-8}V{y+16}a4 5 0 0 1 8 0V{y+h-8}Z',I) for k in range(n))+R(x-w/2-3,y+h-6,w+6,7,gn,stk(2.4))
    keel=lambda x,y,w,f,f2:A(f'M{x-w} {y}Q{x-w} {y-w*.95:.1f} {x} {y-w*1.45:.1f}Q{x+w} {y-w*.95:.1f} {x+w} {y}Z',f,I,2.8,ST)+A(f'M{x-w*.6:.1f} {y}Q{x-w*.6:.1f} {y-w*.55:.1f} {x} {y-w*.86:.1f}Q{x+w*.6:.1f} {y-w*.55:.1f} {x+w*.6:.1f} {y}Z',f2,I,2.2)
    b+=onion(124,262,29,(bl,cr))+drum(124,262,36,64,2)+onion(316,262,29,(gn,go))+drum(316,262,36,64,2)+onion(cx,196,56,(gn,go,bl))+drum(cx,196,70,120,3)
    b+=onion(82,356,25,(go,rd))+drum(82,356,31,56,2)+onion(358,356,25,(go,rd))+drum(358,356,31,56,2)
    # the walls, with rows of little keel arches one above another
    b+=''.join(keel(x,338,25,cr,gn) for x in (170,220,270))+R(98,336,244,250,rd,stk(3.4))+''.join(keel(x,374,30.5,(cr,go)[k%2],(bl,gn)[k%2]) for k,x in enumerate((128.5,189.5,250.5,311.5)))+R(94,372,252,10,cr,stk(2.6))
    b+=R(56,410,328,178,rd,stk(3.4))+R(50,404,340,11,cr,stk(2.8))+''.join(A(f'M{62+k*22} 420h12v10h-12z',(bl,go,gn)[k%3],I,1.8) for k in range(15))
    b+=''.join(R(x,y,16,5,'#8c3a2c') for x,y in ((66,456),(66,520),(96,488),(120,560),(330,560),(352,456),(352,520),(322,488)))
    for x in (104,336): b+=R(x-20,452,40,86,cr,stk(2.8))+A(f'M{x-11} 530V480Q{x-11} 468 {x} 462Q{x+11} 468 {x+11} 480V530Z',I)+A(f'M{x} 464V530M{x-10} 496H{x+10}',s=go,w=2.4)+keel(x,452,20,go,bl)
    b+=R(162,470,116,118,cr,stk(3.2))+keel(cx,472,62,cr,go)+keel(cx,472,30,bl,cr)+R(160,470,120,9,gn,stk(2.6))+A('M188 588V522Q190 500 220 488Q250 500 252 522V588Z',gn,I,3)+A('M198 588V528Q200 512 220 502Q240 512 242 528V588Z','#6d3a2a',I,2.6)+A('M220 503V588',s=I,w=2.4)+''.join(R(x,486,10,100,rd,stk(2.2)) for x in (168,262))+''.join(R(150-k*9,586+k*8,140+k*18,9,'#e2d7bb',stk(2.6)) for k in range(3))
    # palms either side, and the flowers the city is known for
    def palm(x,k): return G(f'translate({x} 612) scale({k} 1)',A('M-5 20Q8 -90 0 -196L12 -196Q20 -90 11 20Z','#a07a55',I,3)+''.join(A(f'M{-1+j*.6:.0f} {-j*22}h{14}',s='#6d4a32',w=2.4) for j in range(8))+''.join(G(f'translate(6 -198) rotate({a})',A('M0 0Q26 -26 58 -4Q30 -10 0 0Z' if a<80 else 'M0 0Q26 24 58 2Q30 10 0 0Z','#3f7a4c',I,2.4,ST)) for a in (-88,-58,-30,-4,24,156,184,210,238)))
    b+=palm(24,1)+palm(416,-1)+R(0,612,W,170,'#4f7d57',stk())
    rnd=random.Random(17); fl=[]
    for r in range(6):
        for q in range(12): fl.append((-14+q*42+(r%2)*21+rnd.uniform(-4,4),632+r*27+rnd.uniform(-4,4),(q*2+r*3)%5))
    for x,y,c in fl:
        c1,c2=((('#d9493a','#8c2a20')),(P,'#d9b04c'),('#e8a0a0','#b8503f'),('#d9b04c','#b8783c'),('#c97fa6','#7d3f63'))[c]
        b+=A(f'M{x-15:.0f} {y+10:.0f}q8 -14 15 -4q7 -10 15 4q-8 8 -15 2q-7 6 -15 -2z','#2f6b4a',I,1.6)+G(f'translate({x:.1f} {y:.1f}) rotate({rnd.randrange(72)})',''.join(G(f'rotate({k*51.4:.0f})',A('M0 0L-6 -12L-3 -10.500L0 -13.500L3 -10.500L6 -12Z',c1,I,1.5,ST)) for k in range(7))+C(0,0,4.6,c2,I,1.4))
    out('sanremo',b,'#7fb3b4')

def dolceacqua():
    rnd=random.Random(31); b=sky((0,130,'#c9cfe3'),(130,120,'#dcdbe6'),(250,240,'#efe4d8'))+C(352,84,34,'#fbeccb')
    b+=A('M-4 300Q90 190 230 214T444 210V520H-4Z','#9db39a',I,3)+A('M-4 380Q60 236 170 222T330 300T444 400V520H-4Z','#6d9468',I,3)
    # the castle of the Doria
    st_='#b3a48c'; b+=A('M66 236L72 150L92 144V128L112 134V112H140V126L166 120V100H196V122L214 128V150L236 160L244 238Z',st_,I,3.4,ST)+R(56,120,34,124,'#c4b59a',stk())+R(76,122,13,120,'#9a8b73')+R(206,138,34,104,'#c4b59a',stk())+R(226,140,13,100,'#9a8b73')+''.join(R(x,y,9,15,I) for x,y in ((106,152),(132,152),(158,148),(184,150),(118,186),(146,184),(174,186)))+''.join(R(x,y,7,14,I,'rx="3.500"') for x,y in ((66,146),(66,186),(216,166),(216,200)))+''.join(A(f'M{x} {y}h{w}',s='#8d7e67',w=2.6,e='stroke-linecap="round"') for x,y,w in ((104,176,14),(152,172,16),(190,176,12),(128,212,16),(170,212,14),(100,216,12)))
    # the old quarter below it
    sc=['#c9a58a','#b98f78','#d3b493','#c4b59a','#d9b98f','#b8786a','#cdbb95']
    for x,y,w,c in ((60,262,44,0),(104,250,42,2),(146,258,44,1),(190,254,42,3),(232,268,44,5),(24,300,44,4),(68,310,44,1),(112,300,44,3),(156,308,42,0),(198,302,44,6),(242,314,42,2),(284,308,42,1),(0,354,44,2),(44,362,44,5),(88,354,44,4),(132,360,44,2),(176,354,44,1),(220,364,44,3),(264,356,44,0),(308,358,42,4)): b+=house(x,y,w,470-y,sc[c],2,34,None,'#a5553c',10,I,'#5f7d8c',2.8)
    b+=R(352,322,60,150,'#d3b493',stk())+A('M346 324L382 296L418 324Z','#a5553c',I,3,ST)+R(400,244,30,230,'#cdbb95',stk())+A('M396 246L415 214L434 246Z','#5f8f8c',I,3,ST)+A('M409 278V262a6 7 0 0 1 12 0V278Z',I)+C(382,346,9,I)+A('M372 470V430a10 12 0 0 1 20 0V470Z','#8c3226',I,2.6)
    # the river, and the bridge whose one arch closes into a ring on the water
    wy=560; b+=R(0,466,W,wy-466+4,'#7fa56f',stk())+R(0,wy,W,H-wy,'#5d8fa0')+A(f'M0 {wy}H440',s=I,w=3.2)
    ang=lambda q,yy:f'M{220-q} {wy}A{q} {q} 0 0 {yy} {220+q} {wy}'
    b+=f'<clipPath id="rv"><rect y="{wy+2}" width="{W}" height="300"/></clipPath><g clip-path="url(#rv)">'+A(f'M-10 {wy}V{wy+62}C70 {wy+80} 130 {wy+178} 220 {wy+188}C310 {wy+178} 370 {wy+80} 450 {wy+62}V{wy}H380A160 146 0 0 1 60 {wy}Z','#94938a')+'</g>'
    for _ in range(150):
        x,y=rnd.uniform(-6,436),rnd.uniform(wy+8,H-4); w=rnd.uniform(10,30); b+=A(f'M{x:.0f} {y:.0f}q{w/2:.0f} {rnd.uniform(-4,4):.0f} {w:.0f} 0',s=rnd.choice(('#8fbcc4','#a9c9d6','#c9b6d6','#e8c9a8','#7fa9a0','#4a7a8c','#efe4d8')),w=5,e='stroke-linecap="round" opacity=".8"')
    br=f'M-10 {wy+2}V{wy-62}C70 {wy-80} 130 {wy-178} 220 {wy-188}C310 {wy-178} 370 {wy-80} 450 {wy-62}V{wy+2}H380A160 146 0 0 0 60 {wy+2}Z'
    b+=f'<clipPath id="br"><path d="{br}"/></clipPath>'+A(br,'#cdb795')+'<g clip-path="url(#br)">'
    for r in range(18):
        x=-20+(r%2)*13
        while x<460: w=rnd.uniform(20,32); b+=R(x,wy-192+r*11,w,10,rnd.choice(('#cdb795','#bda684','#d9c6a6','#b39c80','#c4b59a')),f'stroke="#8d7a60" stroke-width="1.300"'); x+=w
    b+='</g>'
    for k in range(27):
        t=math.pi*(k+.5)/27; x,y=220-168*math.cos(t),wy-154*math.sin(t); b+=G(f'translate({x:.1f} {y:.1f}) rotate({-90+math.degrees(t):.1f})',R(-9.4,-8,18.8,16,('#e2d3b5','#cbb796')[k%2],stk(2)))
    b+=A(br,'none',I,3.4,ST)+A(f'M-10 {wy-62}C70 {wy-80} 130 {wy-178} 220 {wy-188}C310 {wy-178} 370 {wy-80} 450 {wy-62}',s=I,w=13)+A(f'M-10 {wy-62}C70 {wy-80} 130 {wy-178} 220 {wy-188}C310 {wy-178} 370 {wy-80} 450 {wy-62}',s='#e2d3b5',w=7)
    b+=''.join(A(f'M{x} {wy+6}q-6 -22 -2 -40M{x+7} {wy+6}q2 -18 8 -32M{x-7} {wy+6}q-4 -14 -10 -24',s='#4f7d57',w=4,e='stroke-linecap="round"') for x in (18,46,398,424))
    out('dolceacqua',b,'#c9cfe3')
for f in (boccadasse,facciata,jeans,mezzaro,ardesia,portovenere,monterosso,vernazza,corniglia,manarola,riomaggiore,levanto,genova,camogli,portofino,cervo,sanremo,dolceacqua): f()
