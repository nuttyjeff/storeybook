# Makes walnut.webp: a seamless top-down dark espresso walnut (fine, mostly straight grain, low contrast) (1024 x 1024, grain along x), procedurally, for the book's round table.
# Usage: python3 make-walnut.py [output folder]   (needs numpy and Pillow). Deterministic (fixed seed).
import numpy as np, sys, os
from PIL import Image
N=1024;rng=np.random.default_rng(20261213)
OUT=(sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))).rstrip('/')+'/'
k=np.fft.fftfreq(N)*N
def field(fx,fy,p=2.0):
    """periodic noise: white noise filtered to wavelengths around N/fx across x and N/fy across y"""
    w=rng.standard_normal((N,N));F=np.fft.fft2(w)
    kx=k[None,:]/fx;ky=k[:,None]/fy;r=np.sqrt(kx*kx+ky*ky)
    g=np.exp(-r**p);g[0,0]=0;a=np.real(np.fft.ifft2(F*g));return (a-a.mean())/a.std()
y,x=np.mgrid[0:N,0:N].astype(np.float64)
# long, gently wavy grain: lines across y, warped slowly along x and a little by broader figure
warp=field(1.5,3,1.5)*4+field(4,7)*1.2+field(.8,1.2)*7
yy=y+warp
lines1=np.sin(2*np.pi*(yy*24/N))          # main growth lines
lines2=np.sin(2*np.pi*(yy*61/N+field(6,10)*.15))
lines3=np.sin(2*np.pi*(yy*143/N+field(10,18)*.2))
late=np.clip((lines1*.45+lines2*.35+lines3*.2)*.5+.5,0,1)
late=late**2.2                               # thin darker latewood bands
streak=np.clip(field(.7,4,1.6)*.6+.1,0,1)    # broad darker streaks along the grain
figure=np.clip(field(2,2.5)*.5+.5,0,1)       # golden figure patches
pores=np.clip(field(120,500,1.0)*.9-.6,0,1)*np.clip(field(30,90)*.5+.6,0,1)
# owner, 13 Dec 2026: exactly the table of the cognac folio picture: very dark espresso walnut, faint fine grain, no strong figure, no orange
base=np.array([.205,.112,.080]);dark=np.array([.105,.055,.040]);gold=np.array([.25,.14,.095])
col=base[None,None,:]*np.ones((N,N,1))
col=col*(1-figure[...,None]*.15)+gold*figure[...,None]*.15
col=col*(1-late[...,None]*.32)+dark*late[...,None]*.32
col=col*(1-streak[...,None]*.3)+dark*streak[...,None]*.3
col=col*(1-pores[...,None]*.2)
col*=(1+field(20,60)*.02)[...,None]
img=(np.clip(col,0,1)**(1/1.0)*255+.5).astype(np.uint8)
Image.fromarray(img).save(OUT+'walnut.webp',quality=82,method=6)
print('walnut.webp',os.path.getsize(OUT+'walnut.webp'),'bytes; mean',img.reshape(-1,3).mean(0))
