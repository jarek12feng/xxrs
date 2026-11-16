"""Derive short presentation cues from the project's original stereo masters.
No pitch/time stretching; 44.1 kHz PCM, edge fades, RMS target plus peak ceiling.
Run with numpy/scipy; encode masters with tools/compress-audio.mjs or afconvert.
"""
from pathlib import Path
import json
import numpy as np
from scipy.io import wavfile
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'audio-masters/minor-advancement-v1'
REVIEW = ROOT / 'docs/minor-advancement-review-20261116/audio-review'
OUT.mkdir(parents=True, exist_ok=True)
REVIEW.mkdir(parents=True, exist_ok=True)
RATE = 44100

def read(name):
    rate, data = wavfile.read(ROOT / f'audio-masters/original-v1/{name}.wav')
    assert rate == RATE and data.shape[1] == 2
    return data.astype(np.float64) / 32768

def write(path, data):
    assert np.max(np.abs(data)) < 1
    wavfile.write(path, RATE, np.rint(data * 32767).astype(np.int16))

def metrics(data):
    windows = [np.sqrt(np.mean(data[i:i+2205]**2)) for i in range(0,len(data),2205)]
    return dict(seconds=round(len(data)/RATE,3), peak_dbfs=round(float(20*np.log10(np.max(np.abs(data)))),2),
                rms_dbfs=round(float(20*np.log10(np.sqrt(np.mean(data**2)))) ,2),
                loudest_50ms_start=round(int(np.argmax(windows))*.05,2))

specs = [('minor-gather','cultivate',0,1.12,-27,.12),
         ('minor-break','upgrade',.45,1.45,-23,.45),
         ('minor-settle','discovery',0,.32,-27,.18)]
new, report = [], {}
for name, source, start, duration, target, fadeout in specs:
    data = read(source)[round(start*RATE):round((start+duration)*RATE)].copy()
    attack = round(.012*RATE)
    data[:attack] *= np.linspace(0,1,attack)[:,None]
    tail = round(fadeout*RATE)
    data[-tail:] *= np.linspace(1,0,tail)[:,None]**2
    gain = min(10**(target/20)/np.sqrt(np.mean(data**2)), 10**(-9/20)/np.max(np.abs(data)))
    data *= gain
    write(OUT / f'{name}.wav',data)
    new.append(data)
    report[name] = metrics(data)

# Same frame thresholds as the UI (73 frames, values i/72, total 3.6s).
onsets = [np.ceil(at*72)*3.6/73 for at in [0,.32,.9]]
for label, clips in [('before',[read(n) for n in ['cultivate','upgrade','discovery']]),('after',new)]:
    length = max(round(t*RATE)+len(c) for t,c in zip(onsets,clips))
    mix = np.zeros((length,2))
    for t,clip in zip(onsets,clips):
        offset=round(t*RATE)
        mix[offset:offset+len(clip)] += clip*.35
    write(REVIEW / f'{label}-default.wav',mix)
    report[label+'-default'] = metrics(mix)
report['beat_onsets_seconds'] = list(onsets)
(REVIEW / 'measurements.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))

# Frequent ordinary cultivation: short, quiet acknowledgement, no fanfare.
routine = read('cultivate')[:round(.85*RATE)].copy()
attack, tail = round(.02*RATE), round(.3*RATE)
routine[:attack] *= np.linspace(0,1,attack)[:,None]
routine[-tail:] *= np.linspace(1,0,tail)[:,None]**2
routine *= 10**(-29/20)/np.sqrt(np.mean(routine**2))
routine_dir = ROOT / 'audio-masters/routine-v1'
routine_dir.mkdir(parents=True,exist_ok=True)
write(routine_dir / 'routine-cultivate.wav',routine)
print('routine-cultivate', metrics(routine))
