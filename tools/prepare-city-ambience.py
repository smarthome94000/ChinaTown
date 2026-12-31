"""Prepare supplied city recordings into seamless, level-matched stereo MP3 loops.
Usage: python tools/prepare-city-ambience.py /path/to/upload-directory
Requires ffmpeg and numpy. Original source files remain untouched.
"""
import pathlib, subprocess, sys
import numpy as np
src=pathlib.Path(sys.argv[1])
out=pathlib.Path(__file__).resolve().parent.parent/'public/assets/sound/ambience'
out.mkdir(parents=True,exist_ok=True)
sr=32000
for i in (1,2,3,4,5,6,7,9,10):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(src/f'city bg sounds ({i}).mp3'),'-f','f32le','-ac','2','-ar',str(sr),'-'])
    x=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
    k=int(1.5*sr)
    t=np.linspace(0,np.pi/2,k,dtype=np.float32)[:,None]
    loop=np.concatenate((x[-k:]*np.cos(t)+x[:k]*np.sin(t),x[k:-k]),axis=0)
    # Match RMS while gently limiting rare peaks, using a continuous soft knee.
    def leveled(g):
        y=loop*g
        a=np.abs(y)
        return np.sign(y)*np.where(a<=.25,a,.25+.40*np.tanh((a-.25)/.40))
    lo,hi=0,20
    for _ in range(24):
        mid=(lo+hi)/2
        if np.sqrt(np.mean(leveled(mid)**2))<10**(-24/20):lo=mid
        else:hi=mid
    loop=leveled(hi).astype('<f4')
    dst=out/f'city-zone-{i:02d}.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',str(dst)],input=loop.tobytes(),check=True)
    dec=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(dst),'-f','f32le','-ac','2','-ar',str(sr),'-']),dtype='<f4').reshape(-1,2)
    print(f'{i:02d}: {len(dec)/sr:.2f}s, RMS {20*np.log10(np.sqrt(np.mean(dec**2))):.1f} dBFS, peak {20*np.log10(np.max(np.abs(dec))):.1f} dBFS, seam step {np.max(np.abs(dec[0]-dec[-1])):.4f}')
