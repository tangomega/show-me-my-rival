# Dev-only: paints the map of the first piece (v2/src/night/a_map.data.js). Needs the room stills of the plan's map in ./out and the repo in ./repo (/mnt/project-files/fortress-plan/work/map.py says how).
import re,json,sys,math,random
from collections import Counter
from PIL import Image,ImageDraw,ImageChops
OUT='/mnt/project-files/fortress-plan/' if 'final' in sys.argv else '/home/user/mapart/'
D=json.load(open('out/pal.json'));P={k:[tuple(int(D['hex'][i][j:j+2],16) for j in(1,3,5)) for i in v] for k,v in D['R7'].items() if isinstance(v,list)}
N,S,G,B,T,V,C,W,ST,E=[P[k] for k in('night','stone','gold','bone','teal','violet','cloth','wood','steel','ember')]
PAL=[c for v in P.values() for c in v]
def near(c): return min(PAL,key=lambda p:sum((a-b)**2*w for a,b,w in zip(p,c,(3,4,2))))
_c={}
def snap(c):
    if c not in _c:_c[c]=near(c)
    return _c[c]
# --- font: the game's 5x7 letters, stretched to 9 rows
F={m[0]:m[1].split('/') for m in re.findall(r"^    '(.)': '([#./]*)'",open('repo/src/art/font.js').read(),re.M)}
def glyph(ch):
    r=F[ch];w=max(map(len,r));r=[x.ljust(w,'.') for x in r]+['.'*w]*(7-len(r));return [r[i] for i in(0,1,1,2,3,4,5,5,6)]
def tw(s): return sum(3 if c==' ' else len(glyph(c)[0])+1 for c in s)-1
def text(im,s,x,y,col,sh=N[0]):
    for dx,dy,c in((1,0,sh),(0,1,sh),(1,1,sh),(-1,0,sh),(0,-1,sh),(0,0,col)):
        X=x
        for ch in s:
            if ch==' ':X+=3;continue
            g=glyph(ch)
            for j,row in enumerate(g):
                for i,p in enumerate(row):
                    if p=='#':im.putpixel((X+i+dx,y+j+dy),c)
            X+=len(g[0])+1
def half(name,x0,y0,w,h):
    a=Image.open(f'out/room_{name}.png').convert('RGB');o=Image.new('RGB',(w,h))
    for y in range(h):
        for x in range(w):
            q=[a.getpixel((min(179,max(0,x0+2*x+i)),min(229,max(0,y0+2*y+j)))) for j in(0,1) for i in(0,1)]
            c=Counter(q).most_common()
            m=[k for k,v in c if v==c[0][1]]
            o.putpixel((x,y),max(m,key=lambda k:sum(k)))      # a tie goes to the lighter one: thin lights survive
    return o
def tone(im,k,tint=(1,1,1),box=None):
    b=box or(0,0,im.width,im.height)
    for y in range(b[1],b[3]):
        for x in range(b[0],b[2]):
            c=im.getpixel((x,y));im.putpixel((x,y),snap(tuple(min(255,int(v*k*t)) for v,t in zip(c,tint))))
def art(im,rows,key,x,y):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in key and 0<=x+i<im.width and 0<=y+j<im.height:im.putpixel((x+i,y+j),key[c])
def fig(name,flip=False):
    a=Image.open(f'out/fig_{name}.png').convert('RGBA');a=a.crop(a.getbbox());return a.transpose(0) if flip else a
def outlined(a,col):
    o=Image.new('RGBA',(a.width+2,a.height+2));m=a.split()[3]
    for d in((0,1),(1,0),(2,1),(1,2)):o.paste(col+(255,),d,m)
    o.paste(a,(1,1),m);return o

WW,HH=270,375
RW,RH=68,64
CX=[12,84,190];SX,SW=156,30             # rooms, stair shaft
FY=[80,171,262]                          # top of each floor's rooms
TB,NB=14,13                              # title course above, name course below
X0,X1=7,263
ROOM={(0,0):('BELL TOWER','vespers',22,30),(0,1):('DRAUGHT','draught',14,52),(0,2):('BLOOD MOON','moon',0,0),
 (1,0):('NAVE','navedoor',2,54),(1,1):('FEAST','feast',22,62),(1,2):('STAGE','stage',22,64),
 (2,0):('WAKE','wake',22,46),(2,1):('KILN','kiln',22,74),(2,2):('LEAK','leak',22,86)}
MASKMAN=["....kkkkkk....","...kwwwwwwk...","...kwwwwwwk...","...kwwwwwwk...","...kwwwwwwk...","...kwwwwwwk...","....kwwwwk....","..kkRkkkkRkk..",
".kRRRRkkRRRRk.",".kRrRRRRRRrRk.","kRRrRRRRRRrRRk","kRrkRRrrRRkrRk","kRrkRRrrRRkrRk","kRRkkRrrRkkRRk",".kwkRRRRRRkwk.",".kkRRRrrRRRkk.",
".kRRRRrrRRRRk.",".kRRrRkkRrRRk.",".kRrRkkkkRrRk.",".kRrRk..kRrRk.",".kssk....kssk.",".kssk....kssk.","kkkkk....kkkkk"]
BODY=["..............................kkkkkk...","......kkkkkkkkk..............kwwwwwwk..","....kkRRRRRRRRRkkkkk....kkkkkwwwwwwwk..","..kkRRRRRRrrRRRRRRRRkkkkRRRRkwwwwwwwrk.",".kRRRRRRrrrrRRRRRRRRRRRRRRRRkwwwwwwwrk.","kssskRRRRRRRRRrrrrrRRRRRrrRRkwwwwwwwk..","kssssRRRRRRRRRRRRrrrrRRRRRRkkwwwwwwk...","ksskkkkkRRRRRRRRRRRRRRRkkkkk.kkkkkk....",".kkk....kkkkkkkkkRRRRRRkwwk............","..................kkkkkkkkk............"]
def bricks(d,x0,y0,x1,y1,base,lt,dk,seed=0,bh=5,bw=11):
    r=random.Random(seed);d.rectangle((x0,y0,x1-1,y1-1),fill=base)
    for j,y in enumerate(range(y0,y1,bh)):
        d.line((x0,min(y+bh-1,y1-1),x1-1,min(y+bh-1,y1-1)),fill=dk)
        x=x0-(j%2)*(bw//2)
        while x<x1:
            if x>=x0:d.line((x,y,x,min(y+bh-1,y1-1)),fill=dk)
            if r.random()<.35 and x+1<x1:d.line((max(x0,x+1),y,min(x1-1,x+bw-1),y),fill=lt)
            x+=bw
def planks(a,rows):
    d2=ImageDraw.Draw(a)
    for yy,s in rows:
        for k,cc in((-5,N[0]),(-4,W[4]),(-3,W[3]),(-2,W[3]),(-1,W[2]),(0,W[3]),(1,W[3]),(2,W[2]),(3,W[1]),(4,N[0])):d2.line((0,yy+k-s//2,RW,yy+k+s-s//2),fill=cc)
        for q in(5,62):
            v=yy+(s*q)//RW-s//2;d2.rectangle((q,v-1,q+1,v),fill=ST[4])
def lampart(a,lx,ly):
    d2=ImageDraw.Draw(a)
    d2.ellipse((lx-9,ly-9,lx+9,ly+9),fill=W[2]);d2.ellipse((lx-6,ly-6,lx+6,ly+6),fill=G[2])
    d2.line((lx,0,lx,ly-6),fill=N[0]);d2.rectangle((lx-3,ly-6,lx+3,ly+4),fill=N[0]);d2.rectangle((lx-2,ly-4,lx+2,ly+3),fill=G[4]);d2.rectangle((lx-1,ly-2,lx+1,ly+2),fill=G[5])
def ajar(a,full):
    tone(a,.36,(1,.9,1.25));m=Image.new('L',a.size,0);dm=ImageDraw.Draw(m)
    dm.polygon([(48,13),(48,RH-12),(28,RH),(0,RH),(0,RH-10)],fill=255)
    a.paste(full,(0,0),m);d2=ImageDraw.Draw(a)
    d2.polygon([(48,RH-12),(51,RH-12),(36,RH),(6,RH)],fill=G[3]);d2.polygon([(49,RH-12),(50,RH-12),(27,RH),(17,RH)],fill=G[4])
    d2.rectangle((44,7,67,RH-12),fill=N[0]);d2.rectangle((45,9,67,RH-12),fill=S[3])
    d2.rectangle((48,12,65,RH-12),fill=G[4]);d2.rectangle((48,12,50,RH-12),fill=G[5])
    d2.polygon([(53,12),(66,8),(66,RH-7),(53,RH-12)],fill=W[2]);d2.line((52,12,52,RH-12),fill=N[0])
    for q in(57,61):d2.line((q,11,q,RH-10),fill=W[1])
    d2.line((53,12,53,RH-12),fill=W[4]);d2.line((53,20,66,17),fill=ST[2]);d2.line((53,43,66,47),fill=ST[2]);d2.rectangle((55,30,56,32),fill=G[3])
def seat(a):
    ex=45-1;d2=ImageDraw.Draw(a);px=ex-13
    d2.rectangle((px+1,RH-31,px+26,RH-6),fill=S[1]);d2.rectangle((px+3,RH-33,px+24,RH-31),fill=S[3]);d2.line((px+3,RH-34,px+24,RH-34),fill=S[4])
    d2.rectangle((px-1,RH-14,px+28,RH-6),fill=S[2]);d2.line((px-1,RH-15,px+28,RH-15),fill=S[4]);return px
def room(name,src,ox,oy,st):
    a=half(src,ox,oy,RW,RH)
    if name=='NAVE' and st!='shut':px=seat(a)
    if st=='shut':
        tone(a,.42,(.95,.95,1.2));planks(a,[((12,7),(30,-6),(47,6)),((14,-6),(33,5),(50,-7)),((11,5),(31,7),(48,-5))][len(name)%3])
    man={'k':N[0],'w':B[4],'r':C[4],'R':C[2],'s':ST[2]}
    if st in('new','lamp') and name=='NAVE':art(a,MASKMAN,man,px+7,RH-4-len(MASKMAN))
    if st=='new' and name=='KILN':art(a,MASKMAN,man,6,RH-2-len(MASKMAN))
    if st=='lamp':
        lampart(a,12,22)
        if name=='KILN':art(a,MASKMAN,man,20,RH-2-len(MASKMAN))
    if st=='dark':
        tone(a,.33,(.8,.9,1.5));ImageDraw.Draw(a).ellipse((9,RH-13,60,RH+4),fill=N[3]);art(a,BODY,man,16,RH-15)
    if st=='ajar':ajar(a,a.copy())
    return a
def make(state,nv='new',kn='new'):
    im=Image.new('RGB',(WW,HH),N[1]);d=ImageDraw.Draw(im);r=random.Random(7)
    # sky: flat bands, stars, a far ridge
    for y,c in((0,N[0]),(30,N[1]),(120,V[0]),(170,V[1])):d.rectangle((0,y,WW,HH),fill=c)
    for i in range(70):
        x,y=r.randrange(WW),r.randrange(120);im.putpixel((x,y),r.choice([N[3],N[4],B[2],B[4]]))
    for x,y in((60,14),(128,30),(20,40),(176,10)):
        for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1)):im.putpixel((x+a,y+b),B[4] if (a,b)==(0,0) else N[4])
    # the moon, asleep, behind the roof
    mx,my,R=224,82,37
    for rr,c in((R+10,C[0]),(R+5,C[1]),(R+1,C[2])):d.ellipse((mx-rr,my-rr,mx+rr,my+rr),fill=c)
    M=half('moon',90-2*R,78-2*R,2*R,2*R);mk=Image.new('L',M.size,0);ImageDraw.Draw(mk).ellipse((0,0,2*R-1,2*R-1),fill=255)
    im.paste(M,(mx-R,my-R),mk)
    # the mountain: the depths are dug into it, the road reaches the gate on the left
    left=[(0,232),(3,234),(7,234)];d.polygon([(0,236),(16,236),(16,HH),(0,HH)],fill=S[1])
    d.polygon([(256,214),(262,222),(266,240),(270,252),(270,HH),(250,HH)],fill=S[1])
    d.rectangle((0,340,WW,HH),fill=S[1])
    d.rectangle((0,334,WW,HH),fill=S[0])
    q=[]                                                         # crags: tall facets, each with one flat tone, lit from the moon's side
    for j in range(4):
        for i in range(-1,13):q.append((i*23+(j%2)*11+r.randrange(-8,9),338+j*13+r.randrange(-5,6),r.choice([0,1,1,2,2])))
    def own(x,y):return min(range(len(q)),key=lambda k:(q[k][0]-x+(y-q[k][1])*.45)**2+((q[k][1]-y)*1.25)**2)
    O=[[own(x,y) for x in range(WW)] for y in range(334,HH+1)]
    for y in range(334,HH):
        for x in range(WW):
            k=O[y-334][x];c=S[q[k][2]] if y<366 else S[max(0,q[k][2]-1)]
            if y>334 and O[y-335][x]!=k and q[k][2]:c=S[q[k][2]+1]
            elif O[y-333][x]!=k:c=S[0]
            im.putpixel((x,y),c)
    for y in range(240,345,9):
        d.line((0,y+r.randrange(4),5,y+r.randrange(6)),fill=S[2]);d.line((264,y+r.randrange(4),269,y+r.randrange(6)),fill=S[2])
    d.line((0,235,8,235),fill=S[4]);d.line((0,236,8,236),fill=S[3])
    # roofs
    ty=FY[0]-TB
    def cren(x0,x1,y):
        for x in range(x0,x1-4,9):bricks(d,x,y-6,x+6,y,S[2],S[3],S[1],x);d.line((x,y-7,x+5,y-7),fill=S[4])
    def cone(cx,hw,y,h):
        for j in range(h):
            w=round(hw*(j/h)**.86);yy=y-h+j
            d.line((cx-w,yy,cx+w,yy),fill=N[2]);d.line((cx-w,yy,cx-w*.45,yy),fill=N[1]);d.line((cx+w*.45,yy,cx+w,yy),fill=N[3])
            if j%5==4:d.line((cx-w,yy,cx+w,yy),fill=N[1])
        d.line((cx-hw-1,y,cx+hw+1,y),fill=N[4])
        d.line((cx,y-h-6,cx,y-h),fill=ST[3])
    cren(X0+76,SX-2,ty)
    bricks(d,SX-4,ty-22,SX+SW+4,ty,S[2],S[3],S[1],5);cone(SX+SW//2,SW//2+6,ty-22,30)
    d.rectangle((SX+12,ty-15,SX+17,ty-5),fill=G[4]);d.rectangle((SX+14,ty-15,SX+15,ty-5),fill=G[3]);d.line((SX+12,ty-10,SX+17,ty-10),fill=W[1])
    cone(X0+38,41,ty-1,44)
    for q in(-14,14):                                             # dormers with light
        d.rectangle((X0+38+q-3,ty-14,X0+38+q+3,ty-6),fill=N[0]);d.rectangle((X0+38+q-2,ty-13,X0+38+q+2,ty-7),fill=G[3])
    d.line((118,ty-26,118,ty-1),fill=W[4]);d.polygon([(119,ty-26),(134,ty-22),(119,ty-18)],fill=C[3]);d.line((119,ty-26,133,ty-22),fill=C[4])
    d.rectangle((X0-3,334,X1+3,341),fill=S[2]);d.line((X0-3,334,X1+3,334),fill=S[4])
    # the body of the fortress
    bricks(d,X0,ty,SX+SW+4,FY[0]+RH+NB,S[2],S[3],S[1],1)
    bricks(d,X0,FY[0]+RH,X1,FY[2]+RH+NB,S[2],S[3],S[1],2)
    bricks(d,X1-5,FY[0]+34,X1,FY[0]+RH,S[2],S[3],S[1],3);cren(X1-6,X1+3,FY[0]+34)
    d.line((X0,ty,X0,FY[2]+RH+NB),fill=S[4]);d.line((X1-1,FY[0]+34,X1-1,FY[2]+RH+NB),fill=S[1])
    d.line((X0,ty,SX+SW+3,ty),fill=S[4])
    # rooms
    for (f,c),(name,src,ox,oy) in ROOM.items():
        x,y=CX[c],FY[f]
        if src=='moon':
            g=half('moon',22,130,RW,32);cut=Image.new('L',g.size,255)
            for i in range(RW):
                for j in range(8):
                    if g.getpixel((i,j)) not in(V[1],V[0],V[2]) and j<5:cut.putpixel((i,j),0)
            im.paste(g,(x,y+RH-32),cut)
            if 1:tone(im,.62,(.95,.95,1.1),(x,y+RH-32,x+RW,y+RH))
            continue
        a=room(name,src,ox,oy,{'NAVE':nv,'KILN':kn}.get(name,'shut'))
        im.paste(a,(x,y));d.rectangle((x-1,y-1,x+RW,y+RH),outline=N[0])
    # the stair, one shaft through all floors
    top,bot=FY[0]-1,FY[2]+RH
    d.rectangle((SX,top,SX+SW-1,bot-1),fill=N[0]);bricks(d,SX+1,top,SX+SW-1,bot,N[1],N[2],N[0],9,6,12)
    d.rectangle((SX-1,top-1,SX+SW,bot),outline=N[0])
    def flight(ya,yb,right):                                      # from ya (upper) down to yb, falling to the right or left
        n=(SW-6)//3;
        for i in range(n+1):
            y=ya+round((yb-ya)*i/n);x=(SX+1+i*3+1) if right else (SX+SW-5-i*3)
            d.rectangle((x,y,x+3,y),fill=S[4]);d.rectangle((x,y+1,x+3,y+2),fill=S[3]);d.rectangle((x,y+3,x+3,y+4),fill=S[1])
    fl=[FY[i]+RH-5 for i in range(3)]
    for a,b in((fl[0],fl[1]),(fl[1],fl[2])):
        g=(b-a)/3
        for i in range(3):flight(round(a+g*i),round(a+g*(i+1)),i%2==0)
    for i,y in enumerate(fl):
        d.rectangle((SX,y,SX+SW-1,y+5),fill=S[2]);d.line((SX,y,SX+SW-1,y),fill=S[4]);d.line((SX,y+1,SX+SW-1,y+1),fill=S[3])
    for y in(FY[0]+18,):d.rectangle((SX+11,y,SX+18,y+17),fill=S[3]);d.rectangle((SX+12,y+1,SX+17,y+16),fill=G[3]);d.line((SX+14,y+1,SX+14,y+16),fill=W[1]);d.line((SX+12,y+8,SX+17,y+8),fill=W[1])
    # doorways in the walls
    for f in range(3):
        y1=FY[f]+RH-5
        for x0,x1 in((CX[0]+RW,CX[1]),(CX[1]+RW,SX),(SX+SW,CX[2])):
            d.rectangle((x0-1,y1-26,x1,y1),fill=N[0]);d.rectangle((x0,y1-24,x1-1,y1-1),fill=S[0]);d.line((x0-1,y1-27,x1,y1-27),fill=S[4]);d.rectangle((x0-1,y1,x1,y1+1),fill=S[3])
    y1=FY[1]+RH-1;d.rectangle((X0,y1-31,CX[0]-1,y1),fill=V[1]);d.line((X0,y1-32,CX[0]-1,y1-32),fill=S[4]);d.rectangle((X0,y1,CX[0]-1,y1+1),fill=S[4])
    # name and title courses
    for f in range(3):
        if not state:break
        y=FY[f]+RH+1
        for c in range(3):
            d.rectangle((CX[c],y,CX[c]+RW-1,y+NB-3),fill=N[0]);d.line((CX[c],y+NB-2,CX[c]+RW-1,y+NB-2),fill=S[4])
    # water under the leak
    for x,l in((206,16),(224,27),(241,12)):
        d.line((x,FY[2]+RH+NB,x,FY[2]+RH+NB+l),fill=T[3]);d.point((x,FY[2]+RH+NB+l+3),fill=T[4])
    d.ellipse((212,370,236,373),fill=T[2]);d.line((216,371,231,371),fill=T[3])
    return im

import base64,io,json as J
def uri(i):
    q=i.quantize(64,method=2,dither=0) if len(set(i.getdata()))>64 else i.convert('P',palette=1,colors=64);b=io.BytesIO();q.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
base=make(True);base.resize((WW*3,HH*3),0).save('night-map.png')
o={'base':uri(base)}
sh=Image.new('RGB',(RW*4+12,RH*2+4))
for j,(n,v) in enumerate((('NAVE',ROOM[(1,0)]),('KILN',ROOM[(2,1)]))):
    for i,st in enumerate(('new','lamp','dark','ajar')):
        a=room(*v,st);sh.paste(a,(i*(RW+4),j*(RH+4)));o[n.lower()+'_'+st]=uri(a)
sh.resize((sh.width*4,sh.height*4),0).save('night-rooms.png')
p=outlined(fig('player_idle_0'),N[0]);b=io.BytesIO();p.save(b,'PNG');o['you']='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
print({k:len(v) for k,v in o.items()},p.size)
R="// SHOW ME MY RIVAL 2.0 - the picture of the fortress for the map (made by v2/tools/night/map.py; 270 x 375, rooms 68 x 64)\n(function (R) { 'use strict'; R.NightMapData = "+J.dumps(o)+"; })(globalThis.RIVAL = globalThis.RIVAL || {});\n"
open('/home/user/show-me-my-rival/v2/src/night/a_map.data.js','w').write(R)
