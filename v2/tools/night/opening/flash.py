import glob,sys,numpy as np
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.png'));lut=np.array([((v/255+.055)/1.055)**2.4 if v/255>.04045 else v/255/12.92 for v in range(256)],np.float32)
def grid(p):
    a=np.asarray(Image.open(p).convert('RGB').resize((18,39),Image.BOX));return (lut[a]*np.array([.2126,.7152,.0722],np.float32)).sum(2)
G=[grid(p) for p in f]
# per cell: alternating extrema of at least .1 with the darker below .8; a flash is a pair. How much of the picture flashes more than 3 times in a second
n=len(G);A=np.stack(G).reshape(n,-1);worst=0
tr=[[] for _ in range(A.shape[1])]
for c in range(A.shape[1]):
    x=A[:,c];lo=hi=x[0];d=0
    for i in range(1,n):
        v=x[i]
        if d>=0 and v>hi:hi=v
        if d<=0 and v<lo:lo=v
        if d!=-1 and hi-v>=.1 and v<.8: tr[c].append(i);d=-1;lo=v
        elif d!=1 and v-lo>=.1 and lo<.8: tr[c].append(i);d=1;hi=v
        if d==-1 and v<lo:lo=v
        if d==1 and v>hi:hi=v
cnt=np.zeros((n,A.shape[1]),int)
for c,t in enumerate(tr):
    for i in t:cnt[i,c]+=1
cs=np.cumsum(cnt,0);w=cs.copy();w[60:]-=cs[:-60]
share=(w>6).mean(1);k=int(share.argmax());print('largest share of the picture with more than 3 flashes a second: %.2f at frame %d (limit .25)'%(share.max(),k));print([ (i,round(float(share[i]),2)) for i in range(0,n,30) if share[i]>.1])
print('mean light a half second',[round(float(A[i:i+30].mean()),2) for i in range(0,n,30)])
