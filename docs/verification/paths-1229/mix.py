# RECORD=1 in the browser harness taps playing media elements at 24 kHz.
import sys,numpy as np
x=np.fromfile(sys.argv[1],dtype='<i2')/32768
w=x[:len(x)//2400*2400].reshape(-1,2400)
db=lambda x:10*np.log10(np.maximum(1e-14,x))
energy=db(np.mean(w*w,axis=1))
f=abs(np.fft.rfft(w*np.hanning(2400),axis=1))**2*2/(2400**2*.375)
high=db(f[:,550:1100].sum(1))
flat=db(np.exp(np.log(f[:,550:1100]+1e-20).mean(1)))-db(f[:,550:1100].mean(1))
quiet=(energy<-35)&(energy>-80)
flag=(high>-65)&(high>energy-22)&(flat>-10)
print("seconds,active,quiet,peak,clipped_samples,flagged_quiet,flagged_total,max_adjacent_step")
print(len(w)/10,(energy>-80).sum()/10,quiet.sum()/10,round(abs(x).max(),5),(abs(x)>=32767/32768).sum(),(flag&quiet).sum()/10,flag.sum()/10,round(abs(np.diff(x)).max(),5),sep=',')
