# Offline reference from shipped masters and runtime gains. NOT a browser/system recording.
import wave
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly
from math import gcd
root=Path(__file__).resolve().parents[3]
sequence=[(0,'reunion',.6),(3,'study',.7),(3.18,'study',.7),(3.36,'study',.7),(6,'discern',1),(8,'guard',.45),(8.3,'rest',1),(8.6,'guard',.45),(11,'boat-step',.7),(12,'rest',1),(15,'guard',.45),(16,'rescue-clear',1)]
rate=44100
out=np.zeros((21*rate,2))
for i,(at,cue,gain) in enumerate(sequence):
 path=next((root/'audio-masters').glob('*/'+cue+'.wav'))
 with wave.open(str(path)) as w:
  assert w.getnchannels()==2 and w.getsampwidth()==2
  source_rate=w.getframerate()
  data=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,2)/32768
 if source_rate!=rate:
  common=gcd(rate,source_rate);data=resample_poly(data,rate//common,source_rate//common)
 start=round(at*rate)
 end=min(start+len(data),round(sequence[i+1][0]*rate) if i+1<len(sequence) else len(out))
 out[start:end]=data[:end-start]*gain*.35
with wave.open(str(Path(__file__).with_name('aftercare-reference.wav')),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(rate)
 w.writeframes(np.round(out*32767).astype('<i2').tobytes())
print('reference peak dBFS',round(20*np.log10(abs(out).max()),2))
