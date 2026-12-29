"""Offline instruments for 青玄行记. No samples, all envelopes in seconds."""
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

RATE = 44100
TAU = 2 * np.pi
OUTPUT = Path(__file__).resolve().parents[2] / 'public/audio'


def clock(seconds):
    return np.arange(round(RATE * seconds)) / RATE


def noise(rng, size, low, high):
    band = butter(2, [low, high], 'bandpass', fs=RATE, output='sos')
    x = sosfilt(band, rng.normal(size=size))
    return x / np.std(x)


class Score:
    def __init__(self, seconds, seed=91):
        self.rng = np.random.default_rng(seed)
        # Extra time for instrument tails. Fold back only for loops.
        self.frames = round(RATE * seconds)
        self.audio = np.zeros((self.frames + 9 * RATE, 2))

    def add(self, at, x, gain, pan):
        pos = round(RATE * at)
        length = min(len(x), len(self.audio) - pos)
        signal = x[:length] * gain * np.clip(np.arange(length, 0, -1) / 700, 0, 1)
        self.audio[pos:pos+length] += signal[:, None] * np.sqrt([1-pan, 1+pan])

    def drum(self, at, hz, gain=1, pan=0, rim=False):
        t = clock(.35 if rim else 1.65)
        phase = TAU*hz*t + 5.5 * (1-np.exp(-42*t))
        x = sum(amp * np.sin(phase*ratio) * np.exp(-t*decay)
                for amp, ratio, decay in [(1,1,5),(.66,1.51,7),(.34,2.17,12),(.24,2.81,18),(.25,4.12,33)])
        x += noise(self.rng,len(t),180,4300 if rim else 1600) * .46 * np.exp(-57*t)
        if rim:
            x *= np.exp(-19*t)
        self.add(at,x*np.minimum(1,t*700),gain,pan)

    def mist(self, at, length, gain, swell=False, low=240, high=6300, pan=0):
        t = clock(length)
        env = (t/length)**2 if swell else np.exp(-5*t/length) * np.minimum(1,t*65)
        # Keep the sub-bass rumble. Broad sweeps over quiet bars mask the
        # pitched instruments, so keep only a muted low gust under the attack.
        if high > 1000:
            high = min(high, 840)
            gain *= .12
        self.add(at,noise(self.rng,len(t),low,high)*env,gain,pan)

    def string(self, at, note, gain=.55, pan=0, speed=1, bend=0, bell=False):
        # Bridge colour, slight string stiffness and short fingernail transient.
        t = clock(3.6/speed)
        hz = 440 * 2**((note-69)/12)
        p = TAU*hz*(t + .00045*(1-np.exp(-36*t)) + bend*.058*np.maximum(t-.15,0)**2/(t+.08))
        x = np.zeros_like(t)
        for i in range(1, min(15, int(16000/hz))):
            ratio = i * (1 + (.003 if bell else .00013)*i*i)
            weight = np.sin(i*.58)/i**1.23
            x += weight*np.sin(p*ratio)*np.exp(-t*speed*(1.34+.28*i+.058*i*i))
        x += .081*noise(self.rng,len(t),900,6500)*np.exp(-98*t)
        self.add(at,x*np.minimum(1,t*300),gain,pan)

    def bow(self, at, note, length, gain=.32, pan=0, flute=False, slide=0, attack=.22):
        t = clock(length)
        hz = 440 * 2**((note-69)/12)
        vibrato = .004 * np.sin(TAU*(5.2*t + .035*np.sin(6*t))) * np.minimum(1,2*t)
        freq = hz*(1 + vibrato + slide*.058*np.exp(-15*t))
        p = np.cumsum(freq)*TAU/RATE
        x = np.zeros_like(t)
        for i in range(1, min(16,int(14000/hz))):
            amp = i**(-2.25 if flute else -1.39)
            x += amp*np.sin(i*p+i*.22 + self.rng.uniform(-.1,.1))
        # Give the attack a breath, not the entire sustained chord. Draw the
        # same number of samples to preserve all later bow phases and room IR.
        x += (.032 if flute else .018)*noise(self.rng,len(t),650,3600)*np.exp(-14*t)
        env = np.minimum(1,t/attack)*np.clip((length-t)/min(.32,length*.45),0,1)
        self.add(at,x*env*(.86+.14*np.sin(5*t)),gain,pan)

    def chord(self, at, notes, length, gain=.23, attack=.32):
        for i,n in enumerate(notes):
            pan = [-.39,.38,-.18,.51][i%4]
            self.bow(at,n-.06,length,gain,pan,attack=attack)
            self.bow(at+.026,n+.05,length,gain*.8,-pan,attack=attack)

    def run(self, at, step, notes, gain=.5, pan=.22, speed=1.4):
        for i,n in enumerate(notes):
            if n is not None:
                self.string(at+i*step,n,gain*(1 if i%2==0 else .78),pan,speed)

    def save(self, name, db=-23, loop=False, room=.17, folder='emotion-v1'):
        import soundfile as sf
        # Stereo early reflections and diffuse tail. Mix before wrapping the seam.
        for side in range(2):
            t = clock(1.55)
            tail = noise(self.rng,len(t),140,5600)*np.exp(-4*t)*(t>.03)
            tail *= room / np.linalg.norm(tail)
            for delay,g in [(.043,.56),(.079,.45),(.134,.35)]:
                tail[round((delay+side*.009)*RATE)] += g*room
            x = self.audio[:,side]
            x += fftconvolve(x,tail)[:len(x)]
        y = self.audio[:self.frames]
        if loop:
            tail = self.audio[self.frames:]
            y[:len(tail)] += tail
        else:
            y *= np.clip(np.arange(len(y),0,-1)/(.48*RATE),0,1)[:,None]
        y *= 10**(db/20) / np.sqrt(np.mean(y*y))
        y = .91*np.tanh(y/.91)
        path = OUTPUT/folder/(name+'.ogg')
        path.parent.mkdir(exist_ok=True)
        sf.write(path,y,RATE,subtype='VORBIS')
        print(name, round(len(y)/RATE,2), round(10*np.log10(np.mean(y*y)),1),round(abs(y).max(),3),flush=True)
