import numpy as np
from PIL import Image, ImageFilter
import sys
# Makes rug-albedo.webp and rug-normal.webp (src/landing/rug) from a generated pile image.
# Usage: python3 make-rug.py [<source image> <output folder> [<preview folder>]]   (needs numpy and Pillow; defaults: rug-source.webp here, this folder)
import os
HERE=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'rug-source.webp');OUT=(sys.argv[2] if len(sys.argv)>2 else HERE).rstrip('/')+'/';S=(sys.argv[3].rstrip('/')+'/') if len(sys.argv)>3 else None
os.makedirs(OUT,exist_ok=True)
img=Image.open(SRC).convert('RGB')
a=np.asarray(img).astype(np.float32)/255.
N=a.shape[0]
def blur(x,r):
    im=Image.fromarray(np.clip(x*255,0,255).astype(np.uint8)) if x.ndim==3 else Image.fromarray(np.clip(x*255,0,255).astype(np.uint8),'L')
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255.
def blurf(x,r):
    # float-precise blur via scaling to 16-bit-ish: use separable gaussian with numpy (wrap)
    from numpy.fft import fft2,ifft2
    n=x.shape[0];k=np.fft.fftfreq(n)
    g=np.exp(-0.5*(2*np.pi*r)**2*(k[:,None]**2+k[None,:]**2))
    if x.ndim==3:return np.stack([np.real(ifft2(fft2(x[...,c])*g)) for c in range(3)],-1)
    return np.real(ifft2(fft2(x)*g))
# 1. flatten lighting: divide by heavy blur of luminance, keep mean
L=a.mean(2)
low=blurf(L,140)
a=a/np.maximum(low,1e-3)[...,None]*L.mean()
# 2. tile: four rolled copies, sin/cos weights, variance-preserving blend
x=np.arange(N)+.5;b=N*.18
def sm(e0,e1,v):
    t=np.clip((v-e0)/(e1-e0),0,1);return t*t*(3-2*t)
f=sm(0,b,x)*sm(0,b,N-x);g=1-f
sx,cx=f[None,:],g[None,:];sy,cy=f[:,None],g[:,None]
h2=N//2
V=[(a,sx*sy),(np.roll(a,h2,1),cx*sy),(np.roll(a,h2,0),sx*cy),(np.roll(np.roll(a,h2,0),h2,1),cx*cy)]
mu=a.reshape(-1,3).mean(0)
num=sum((v-mu)*w[...,None] for v,w in V);den=np.sqrt(sum(w**2 for _,w in V))
t=num/den[...,None]+mu
# 3. grade toward the reference: warmer sand, slightly lower contrast, brighter ivory speckle
Lt=t.mean(2);m=Lt.mean()
# lower the large-scale contrast (clouds) a little, keep the fine speckle
lowt=blurf(Lt,20);fine=Lt-lowt
Ln=m+(lowt-m)*.8+fine*1.15
# speckle brighter: lift the brightest fine detail toward ivory
spk=np.clip((fine-0.02)/0.06,0,1)
taupe=np.array([.62,.56,.48]);ivory=np.array([.93,.89,.80])
k=np.clip((Ln-.45)/.45,0,1)[...,None]
col=taupe+(ivory-taupe)*k
col=col*.82+t*.18*np.array([1.03,1.0,.95])
col=col+spk[...,None]*np.array([.05,.05,.045])
col=np.clip(col,0,1)
Image.fromarray((col*255+.5).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(OUT+'rug-albedo.webp',quality=78,method=6)
# 4. height -> normal (1024)
H=blurf(np.clip(Ln,0,1),1.2)
H=np.asarray(Image.fromarray((np.clip(H,0,1)*65535).astype(np.uint16)).resize((1024,1024),Image.LANCZOS) if False else Image.fromarray(H.astype(np.float32),'F').resize((1024,1024),Image.LANCZOS)).astype(np.float32)
s=6.0
dx=(np.roll(H,-1,1)-np.roll(H,1,1))*.5*s;dy=(np.roll(H,-1,0)-np.roll(H,1,0))*.5*s
nz=np.ones_like(H);nl=np.sqrt(dx*dx+dy*dy+nz*nz)
nm=np.stack([-dx/nl,-dy/nl,nz/nl],-1)*.5+.5
Image.fromarray((nm*255+.5).astype(np.uint8)).save(OUT+'rug-normal.webp',quality=72,method=6)
print('albedo mean',(col*255).reshape(-1,3).mean(0),'std',(col*255).reshape(-1,3).std(0))
# a 3 x 3 preview of the tiling
if S is None: sys.exit(0)
pv=Image.open(OUT+'rug-albedo.webp').resize((512,512));T=Image.new('RGB',(1536,1536))
for i in range(3):
    for j in range(3):T.paste(pv,(i*512,j*512))
T.save(S+'rug-tile-preview.png')
