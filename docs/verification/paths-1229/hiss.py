# Decode with decode.cjs into an empty directory. Analyze every channel.
import numpy as np
import sys,glob,os
def db(a):
    return 10*np.log10(np.maximum(a,1e-14))
print('channel,secs,peak,quiet_s,high_quiet_p95_dBFS,tail_high_p95_dBFS,hiss_s,broad_s')
for file in sorted(glob.glob(sys.argv[1]+'/*.pcm')):
    x=np.fromfile(file,dtype='<f4')
    w=x[:len(x)//4410*4410].reshape(-1,4410)
    energy=db((w*w).mean(1))
    f=abs(np.fft.rfft(w*np.hanning(4410),axis=1))**2*(2/(4410**2*.375))
    high=db(f[:,550:1600].sum(1))
    flat=db(np.exp(np.log(f[:,550:1600]+1e-20).mean(1)))-db(f[:,550:1600].mean(1))
    quiet=(energy<-35)&(energy>-80)
    hiss=(high>-65)&(high>energy-22)&(flat>-10)
    def perc(y):return round(np.percentile(y,95),1) if len(y) else ''
    print(','.join(map(str,[os.path.basename(file)[:-4],round(len(x)/44100,1),round(float(abs(x).max()),4),quiet.sum()/10,perc(high[quiet]),perc(high[-20:]),(hiss&quiet).sum()/10,hiss.sum()/10])))
