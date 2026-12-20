"""Offline section synthesis and hall mix for the five grand scores."""
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

from ensemble import Score, clock, noise, RATE, TAU

MASTERS = Path(__file__).resolve().parents[2] / "audio-masters/grand-v1"
SIZE = 4096


@lru_cache(None)
def table(section, note):
    # Individual resonances stay at fixed frequencies across the instrument's range.
    hz = 440 * 2 ** ((note - 69) / 12)
    k = np.arange(1, min(58, int(15000 / hz) + 1))
    f = k * hz

    def peak(center, width):
        return np.exp(-.5 * ((f - center) / width)**2)

    if section == 'silk':
        amp = (1 + .55 * peak(450, 130) + 1.55 * peak(2450, 690)) / k**1.21
    elif section == 'horn':
        amp = (1 + 2.6 * peak(560, 260) + .55 * peak(1100, 300)) / k**1.46
    elif section == 'ah':
        amp = (.14 + peak(730, 110) + .73 * peak(1130, 130) + .4 * peak(2770, 190)) / k**.87
    else:  # Bamboo flute
        amp = (1 + .4 * peak(1850, 520)) / k**2.3
    spec = np.zeros(SIZE // 2 + 1, complex)
    spec[k] = amp * np.exp(1j * k**2 * .37)
    raw = np.fft.irfft(spec)
    return (raw / np.std(raw)).astype('f')


class Hall(Score):
    def line(self, at, key, length, level, pan=0, section='silk', attack=.23, slide=0):
        """Independent desks with different tuning, bow motion and delayed vibrato."""
        rng = self.rng
        count = dict(silk=5, horn=3, ah=6, flute=1)[section]
        t = clock(length).astype('f')
        freq = 440 * 2 ** ((key - 69) / 12)
        wave = table(section, key)
        for i in range(count):
            rate = rng.uniform(4.55, 5.55)
            phase = rng.uniform(0, TAU)
            offset = (i - (count-1)/2) * .0024
            vib = np.sin(TAU * rate * t + phase + .32 * np.sin(8 * t))
            vib *= .0036 * np.minimum(t * 2.1, 1)
            tune = (1 + offset + vib + .0014 * np.sin(t * 5 + 3 * phase)
                    + slide * .057 * np.exp(-17*t))
            index = np.cumsum(tune, dtype='d') * (SIZE * freq / RATE) + rng.random()*SIZE
            x = wave[index.astype(np.int64) & (SIZE-1)]
            if section == 'flute' or i == 0:
                air = .085 if section == 'flute' else .042
                x += noise(rng, len(t), 920, 5900) * air * (1 + 2*np.exp(-23*t))
            up = min(length * .45, attack * rng.uniform(.84, 1.2))
            down = min(.45, length * .33)
            env = np.minimum(1, t/up) * np.minimum(1, (length-t)/down)
            env *= (.86 + .14*np.sin(t*3+phase)) * (.77 + .23*np.sin(t*np.pi/length))
            side = pan + .16 * (-1)**i if count > 1 else pan
            self.add(at + rng.uniform(0, .028), x*env, level/np.sqrt(count), side)

    def bell(self, at, key, gain=.3):
        t = clock(6.4)
        p = TAU * 440 * 2**((key-69)/12) * t
        x = sum(a * np.sin(r*p) * np.exp(-d*t) for r, a, d in [
            (.501, .43, .9), (1, 1, .68), (1.003, .41, .71), (1.499, .31, 1.1),
            (2.019, .29, 1.3), (2.73, .13, 2.5), (4.07, .09, 3.2), (5.13, .08, 6)])
        self.add(at, x*np.minimum(1, t*310), gain, -.23)

    def cloud(self, at, power=1):
        self.drum(at, 51, power*.84)
        self.mist(at, 2.8, power*.067, low=2800, high=12000, pan=.33)
        if at > 1.4:
            self.mist(at-1.38, 1.38, power*.045, True, 1200, 8200, -.32)

    def pluck(self, at, key, level=.58, pan=-.26, speed=1):
        # Guzheng. Decouple the short nail attack from bridge resonance.
        t = clock(3.2/speed).astype('f')
        p = TAU * 440 * 2**((key-69)/12) * (t+.00045*(1-np.exp(-36*t)))
        x = sum(np.sin(p*i*(1 + .00016*i*i)) * (np.sin(i*.72)/i**1.17)
                * np.exp(-t*speed*(1.24+.245*i+.048*i*i)) for i in range(1, 12))
        x += self.rng.normal(size=len(t))*.062*np.exp(-123*t)
        self.add(at, x*np.minimum(1, t*380), level, pan)

    def master(self, name, loop=False, directory=MASTERS):
        # Stereo hall: asymmetric early reflections plus a diffuse, darker late field.
        for side in range(2):
            t = clock(3.3)
            ir = noise(self.rng, len(t), 135, 5100)*np.exp(-2.45*t)*(t>.054)
            ir *= .35 / np.linalg.norm(ir)
            for delay, g in [(.025, .19), (.047, .16), (.083, .115), (.123, .084)]:
                ir[round((delay+side*.008)*RATE)] += g
            self.audio[:, side] += fftconvolve(self.audio[:, side], ir)[:len(self.audio)]
        y = sosfilt(butter(2, 34, btype='highpass', fs=RATE, output='sos'), self.audio, axis=0)
        out = y[:self.frames]
        if loop:
            tail = y[self.frames:]
            out[:len(tail)] += tail
        else:
            fade = np.linspace(1, 0, int(.68 * RATE))
            out[-len(fade):] *= fade[:, None]
        rms_db = -18.5 if name.startswith("cinema-") else -23.5
        out *= 10**(rms_db/20) / np.sqrt(np.mean(out*out))
        out = .77 * np.tanh(out / .77)
        directory.mkdir(parents=True, exist_ok=True)
        wavfile.write(directory / (name+'.wav'), RATE, np.rint(out*32767).astype('<i2'))
        print(name, round(len(out)/RATE, 2), "sec, peak", round(abs(out).max(), 3), flush=True)
