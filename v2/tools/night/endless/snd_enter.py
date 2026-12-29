# The sound of enter.js: wind and steps outside, one blow at every cut, nothing but the drip and the hum of a room too large inside, and the door
import numpy as np,wave,sys
R=44100;T=31.6;n=int(R*T);t=np.arange(n)/R;rng=np.random.default_rng(7)
def bp(x,a,b):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/R);y=np.fft.irfft(X*np.exp(-((np.log(q+1)-np.log((a*b)**.5))/np.log(b/a))**2*2),len(x));return y/y.std()
def ev(y,s,g):
    i=int(s*R);m=min(len(y),n-i)
    if m>0:o[i:i+m]+=g*y[:m]
o=np.zeros(n);out=np.clip((19.4-t)/.15,0,1)
o+=out*bp(rng.standard_normal(n),200,600)*.03*(1+.6*np.sin(t*.8)*np.sin(t*.37+1))
# the wall hums, and a little deeper the nearer he comes
f=np.interp(t,[0,3.6,6,8.4,10.8,16,19.4],[58,55,49,46,41,37,37]);ph=2*np.pi*np.cumsum(f)/R
o+=out*np.interp(t,[0,3,10,14,19],[.02,.05,.08,.15,.07])*(np.sin(ph)+.6*np.sin(2*ph+.5)+.35*np.sin(3.01*ph)+.2*np.sin(5.02*ph))
u=np.arange(int(R*3))/R
def boom(f,k):return np.exp(-u*k)*(np.sin(2*np.pi*(f*u+f*.5*(1-np.exp(-u*9))/3))+.4*np.sin(4*np.pi*f*u))+.25*np.exp(-u*14)*bp(rng.standard_normal(len(u)),80,300)
for s,g in ((3.6,.34),(6,.4),(8.4,.46),(10.8,.52),(19.4,.7)):ev(boom(44,2.2),s,g)
v=np.arange(int(R*.2))/R
def step(k):return np.exp(-v*34)*bp(rng.standard_normal(len(v)),240*k,900*k)+.9*np.exp(-v*26)*np.sin(2*np.pi*78*k*v)
for i in range(int(19*3.4/2)+1):ev(step(1+.08*(i%2)),i*2/3.4+.1,.085)
for i in range(16):
    s=20.1+i*.588
    if s<27.2:ev(step(1.25),s,.13*max(.1,1-(s-20)/6.5))
# inside: the hum of a room that has no other side
i2=np.clip((t-19.9)/3,0,1)*np.clip((27.42-t)/.03,0,1);o+=i2*(.05*np.sin(2*np.pi*31*t)+.03*np.sin(2*np.pi*46.6*t+np.sin(t*.7))+.012*bp(rng.standard_normal(n),900,2600)*np.clip((t-21)/5,0,1))
ev(boom(33,1.6),27.4,1.1);ev(np.exp(-v*30)*bp(rng.standard_normal(len(v)),500,1800),27.4,.3)
o+=np.clip((t-28.6)/1.5,0,1)*np.clip((31.3-t)/.3,0,1)*.05*(np.sin(2*np.pi*58*t)+.5*np.sin(2*np.pi*116.4*t))
L=int(R*3.6);ir=rng.standard_normal(L)*np.exp(-np.arange(L)/R*1.7);ir=bp(ir,160,1100)*np.exp(-np.arange(L)/R*1.7);ir/=np.sqrt((ir**2).sum())
w=np.fft.irfft(np.fft.rfft(o*np.where(t>19.3,1,.4),n+L)*np.fft.rfft(ir,n+L),n+L)[:n]
x=np.tanh((o+.8*w)*1.3);x*=.88/abs(x).max();x[-int(R*.5):]*=np.linspace(1,0,int(R*.5))
f=wave.open(sys.argv[1],'wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((x*32767).astype('<i2').tobytes())
print([round(float(np.sqrt((x[a*R:(a+2)*R]**2).mean())),3) for a in range(0,28,2)])
