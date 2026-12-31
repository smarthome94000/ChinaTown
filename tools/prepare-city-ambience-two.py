"""Prepare three low-speech city beds from user references.
Usage: python tools/prepare-city-ambience-two.py <upload-directory>
Requires ffmpeg, numpy, scipy, webrtcvad-wheels.
"""
import pathlib, sys, subprocess
import numpy as np
from scipy.signal import butter,sosfiltfilt,resample_poly
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
import webrtcvad
src=pathlib.Path(sys.argv[1]); out=pathlib.Path(__file__).resolve().parent.parent/'public/assets/sound/ambience-two'
out.mkdir(parents=True,exist_ok=True)
files=['baranova_n-city-birds-444667.mp3','freesound_community-city-traffic-outdoor-6414.mp3','freesound_community-city-street-downtown-52115.mp3']
sr=32000; frame=960
def flags(x):
    m=(np.clip(resample_poly(x.mean(axis=1),1,2),-1,1)*32767).astype('<i2')
    vad=webrtcvad.Vad(3)
    return np.array([vad.is_speech(m[i:i+480].tobytes(),16000) for i in range(0,len(m)-479,480)],dtype=float)
def normalize(x,db=-24):
    def level(g):
        y=x*g;a=np.abs(y);return np.sign(y)*np.where(a<.25,a,.25+.40*np.tanh((a-.25)/.40))
    lo,hi=0,25
    for _ in range(24):
        mid=(lo+hi)/2
        if np.sqrt(np.mean(level(mid)**2))<10**(db/20):lo=mid
        else:hi=mid
    return level(hi).astype('<f4')
for i,name in enumerate(files,1):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src/name),'-f','f32le','-ac','2','-ar',str(sr),'-']),dtype='<f4').reshape(-1,2)
    v=flags(x); length=min(len(v),int(36/.03)); stride=max(1,int(.3/.03))
    start=min(range(0,max(1,len(v)-length+1),stride),key=lambda j:float(v[j:j+length].mean()))
    x=x[start*frame:(start+length)*frame].copy(); v=v[start:start+length]
    # Smoothed voice-activity mask; suppress speech-band mid/centre energy.
    mask=gaussian_filter1d(maximum_filter1d(v,size=13),sigma=4)
    envelope=np.interp(np.arange(len(x)),np.arange(len(mask))*frame,mask)
    mid=x.mean(axis=1); side=(x[:,0]-x[:,1])*.5
    speech=sosfiltfilt(butter(3,[250,3800],btype='bandpass',fs=sr,output='sos'),mid)
    cleaned=mid-.82*envelope*speech
    x=np.stack((cleaned+side,cleaned-side),axis=1)
    # Equal-power splice, including at the wrap from its last sample into the first.
    k=int(1.5*sr); t=np.linspace(0,np.pi/2,k)[:,None]
    loop=normalize(np.concatenate((x[-k:]*np.cos(t)+x[:k]*np.sin(t),x[k:-k]),axis=0),{1:-27,2:-22,3:-24}[i])
    dst=out/f'street-bed-{i}.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',str(dst)],input=loop.tobytes(),check=True)
    dec=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(dst),'-f','f32le','-ac','2','-ar',str(sr),'-']),dtype='<f4').reshape(-1,2)
    print(f'{i}: excerpt starts {start*.03:.1f}s, {len(dec)/sr:.2f}s loop, pre-filter voice-activity score {v.mean():.3f}, decoded RMS {20*np.log10(np.sqrt(np.mean(dec**2))):.1f} dBFS, peak {20*np.log10(np.max(np.abs(dec))):.1f} dBFS, seam {np.max(np.abs(dec[0]-dec[-1])):.4f}')
