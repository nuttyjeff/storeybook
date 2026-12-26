# Original score, synthesised here. 95 s, 60 bpm feel (beat = 1 s -> cuts land on whole seconds)
import numpy as np, wave
SR=44100;D=98;N=SR*D;t=np.arange(N)/SR;L=np.zeros(N);R=np.zeros(N);rng=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
def add(x,s,pan=0,g=1):
    i=int(s*SR);n=min(len(x),N-i)
    if n<=0:return
    a=(pan+1)*np.pi/4;L[i:i+n]+=x[:n]*np.cos(a)*g*1.41;R[i:i+n]+=x[:n]*np.sin(a)*g*1.41
def env(n,a,r):
    e=np.ones(n);A=int(a*SR);Q=int(r*SR);e[:A]=np.sin(np.linspace(0,np.pi/2,A))**2;e[-Q:]*=np.cos(np.linspace(0,np.pi/2,Q))**2;return e
def pad(m,d,bright):
    n=int(d*SR);x=np.zeros(n);tt=np.arange(n)/SR
    for det in(-.07,0,.07):
        for h in range(1,7):x+=np.sin(2*np.pi*f(m+det)*h*tt+rng.random()*6.28)*(bright**(h-1))/h
    return x*env(n,1.4,1.8)*(1+.12*np.sin(2*np.pi*.23*tt))/3
def piano(m,d=3.2,v=1):
    n=int(d*SR);tt=np.arange(n)/SR;x=np.zeros(n)
    for h,a in enumerate([1,.55,.28,.16,.09,.05],1):x+=a*np.sin(2*np.pi*f(m)*h*np.sqrt(1+.0004*h*h)*tt)*np.exp(-tt*(1.1+.55*h))
    a=int(.004*SR);x[:a]*=np.linspace(0,1,a);x[-2000:]*=np.linspace(1,0,2000);return x*v
def low(x,fc):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(q/fc)**6),len(x))
def boom(v=1):
    n=int(3.5*SR);tt=np.arange(n)/SR;ph=2*np.pi*np.cumsum(34+46*np.exp(-tt*9))/SR;x=np.sin(ph)*np.exp(-tt*1.5);x+=low(rng.normal(size=n),260)*np.exp(-tt*7)*1.2;x[-3000:]*=np.linspace(1,0,3000);return x*v
def riser(d):
    n=int(d*SR);u=np.linspace(0,1,n);x=rng.normal(size=n);a=low(x,900);b=low(x,5000);y=(a*(1-u)+b*u)*u**2.4;y[-900:]*=np.linspace(1,0,900);return y
# chords, 4 s each: Dm Bb F C ... lifting to D major at the end
prog=[[38,50,57,62,65],[38,50,57,62,65],[34,46,58,62,65],[41,53,57,60,65],[36,48,55,60,64]]
seq=[0,1,2,3,4,0,2,3,4,0,2,3,4,0,2,3,4,0,2,3,2,4]
maj=[38,50,57,62,66]
for i in range(24):
    s=i*4;c=prog[seq[i]] if i<22 else maj
    e=.30 if s<8 else .42 if s<16 else .56 if s<24 else .44 if s<52 else .52 if s<68 else .62 if s<80 else .5 if s<88 else .58
    lev=.45 if s<8 else .6 if s<16 else .85 if s<24 else .64 if s<52 else .82 if s<68 else .98 if s<80 else .75 if s<88 else .95
    for k,m in enumerate(c):add(pad(m,5.6,e),s,[0,-.2,.35,-.5,.5][k],.085*lev*(1.5 if k==0 else 1))
    # piano arpeggio
    if s>=4:
        up=[c[2]+12,c[3]+12,c[4]+12,c[3]+12]
        step=1 if s<16 else .5
        k=0;x=0
        while x<4:
            v=.5 if s<16 else .62;add(piano(up[k%4]+(12 if(k%8)==6 and s>=16 else 0),3,v*(1 if k%4==0 else .7)),s+x,.4*np.sin(k*1.7),.16);k+=1;x+=step
# pulse and drums in the driving parts
def tick(v):
    n=int(.09*SR);x=rng.normal(size=n);x=x-low(x,5000);return x*np.exp(-np.arange(n)/SR*60)*v
def thud(v):
    n=int(.5*SR);tt=np.arange(n)/SR;return np.sin(2*np.pi*np.cumsum(48+60*np.exp(-tt*30))/SR)*np.exp(-tt*8)*v
for a,b,g in((15,23,.75),(32,43,.5),(43,54,.7),(54,68,.9),(68,83,1),(83,88,.6)):
    s=a
    while s<b:add(thud(.42*g),s);add(tick(.05*g),s+.5,.3);add(tick(.03*g),s+.25,-.3);add(tick(.03*g),s+.75,-.3);s+=1
    k=a
    while k<b:
        c=prog[seq[int(k//4)]];n=int(.22*SR);tt=np.arange(n)/SR;x=sum(np.sin(2*np.pi*f(c[1])*h*tt)/h for h in range(1,5))*np.exp(-tt*14);x[:80]*=np.linspace(0,1,80);add(x,k,0,.07*g);k+=.25
for s,v in((7,.35),(15,.8),(23,.7),(32,.4),(43,.6),(54,.8),(68,1.1),(78.4,.7),(83,.4),(88,1)):add(boom(v),s,0,.42)
for s,d,v in((15,3,.8),(23,2,.5),(54,2.5,.7),(68,4.5,1.1),(88,3.5,1)):add(riser(d),s-d,0,.10*v)
for k,m in enumerate([62,66,69,74,78,81]):add(piano(m,5,.8),88+k*.18,-.5+k*.2,.2)
# reverb: convolve with decaying noise
def rev(x,seed):
    r=np.random.default_rng(seed);n=int(2.8*SR);ir=r.normal(size=n)*np.exp(-np.arange(n)/SR*2.3);ir=low(ir,4200);ir/=np.sqrt((ir**2).sum());m=1<<int(np.ceil(np.log2(N+n)));return np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m)[:N]
l=L+.42*rev(L,1);r=R+.42*rev(R,2)
M=np.stack([l,r],1)[:int(95*SR)];M-=M.mean(0);n=len(M);F=np.ones(n);F[:int(1.5*SR)]=np.linspace(0,1,int(1.5*SR))**2;q=int(3*SR);F[-q:]=np.cos(np.linspace(0,np.pi/2,q))**2;M*=F[:,None]
M=np.tanh(M/np.percentile(np.abs(M),99.7)*.85);M/=np.abs(M).max()/.86
w=wave.open('/tmp/claude-0/s/000295887725/scratchpad/video2/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((M*32767).astype('<i2').tobytes());w.close()
for a in range(0,88,8):print(a,round(float(np.sqrt((M[a*SR:(a+8)*SR]**2).mean())),3),end=' | ')
