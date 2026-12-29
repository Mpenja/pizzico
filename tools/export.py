from PIL import Image,ImageDraw
import glob,os
W,H=600,1050;os.makedirs('cards3',exist_ok=True)
a=Image.new('L',(W*2,H*2),0);ImageDraw.Draw(a).rounded_rectangle((0,0,W*2-1,H*2-1),64,fill=255);a=a.resize((W,H),Image.LANCZOS)
for f in glob.glob('final/*.png'):
    m=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS);m.putalpha(a);m.save('cards3/'+os.path.basename(f)[:-3]+'webp',quality=84,method=4)
ids="t0 t1 t7 t13 t18 t21 d3 d14 c5 c9 c13 s8 s13 b10 b13 t11 c7 b6 s14 c12 back d8 s6 b9 t5 c14".split()
s=Image.new('RGB',(13*360,2*630),(245,236,218))
for i,c in enumerate(ids):
    m=Image.open(f'cards3/{c}.webp').resize((360,630),Image.LANCZOS);s.paste(m,((i%13)*360,(i//13)*630),m)
s.save('sprite3.webp',quality=84,method=4)
