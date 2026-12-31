"""Make a seamless flight loop and edited landing flutter from user reference.
Usage: python tools/prepare-pigeon-flight.py <reference.mp3>
"""
import pathlib, subprocess, sys
import numpy as np
sr=24000
src=pathlib.Path(sys.argv[1]); out=pathlib.Path(__file__).resolve().parent.parent/'public/assets/sound/wildlife'
x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-f','f32le','-ac','1','-ar',str(sr),'-']),dtype='<f4')
def normalize(x,db):
    def level(g):
        y=x*g;a=np.abs(y)
        return np.sign(y)*np.where(a<.3,a,.3+.35*np.tanh((a-.3)/.35))
    lo,hi=0.,25.
    for _ in range(24):
        mid=(lo+hi)/2
        if np.sqrt(np.mean(level(mid)**2))<10**(db/20):lo=mid
        else:hi=mid
    return level(hi).astype('<f4')
def write(name,x):
    dst=out/name
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k',str(dst)],input=x.tobytes(),check=True)
    decoded=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(dst),'-f','f32le','-ac','1','-ar',str(sr),'-']),dtype='<f4')
    print(name,round(len(decoded)/sr,3),'s RMS',round(20*np.log10(np.sqrt(np.mean(decoded**2))),1),'dBFS peak',round(20*np.log10(np.max(np.abs(decoded))),1),'dBFS seam',round(float(abs(decoded[-1]-decoded[0])),5))
x=x[int(.08*sr):-int(.08*sr)]
k=int(.75*sr); theta=np.linspace(0,np.pi/2,k)
loop=np.concatenate((x[-k:]*np.cos(theta)+x[:k]*np.sin(theta),x[k:-k]))
write('pigeon-flight-loop.mp3',normalize(loop,-22))
# Short flutter from energetic portion of the final half.
length=int(1.0*sr); candidates=range(len(x)//2,len(x)-length+1,int(.1*sr))
start=max(candidates,key=lambda i:np.mean(x[i:i+length]**2))
landing=normalize(x[start:start+length],-23)
fade_in=int(.07*sr);fade_out=int(.3*sr)
landing[:fade_in]*=np.sin(np.linspace(0,np.pi/2,fade_in))**2
landing[-fade_out:]*=np.cos(np.linspace(0,np.pi/2,fade_out))**2
write('pigeon-landing.mp3',landing)
