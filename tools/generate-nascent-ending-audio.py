"""Render the original pentatonic ending variations and physical accents (NumPy, soundfile)."""
from pathlib import Path
import numpy as np
import soundfile as sf

OUT = Path(__file__).resolve().parents[1] / 'public/audio/nascent-endings-v1'
OUT.mkdir(parents=True, exist_ok=True)
RATE = 32000
rng = np.random.default_rng(76114)


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def tone(freq, seconds, decay, attack=.007, bright=.22):
    t = time(seconds)
    phase = 2 * np.pi * freq * t
    return ((1 - np.exp(-t / attack)) * np.exp(-t / decay)
            * (np.sin(phase) + bright * np.sin(phase * 2.006) * np.exp(-2*t)))


def rub(seconds, smooth, attack, decay):
    t = time(seconds)
    grain = np.convolve(rng.normal(0, 1, len(t)), np.ones(smooth) / np.sqrt(smooth), mode='same')
    return grain * (1 - np.exp(-t/attack)) * np.exp(-t/decay)


def print_cue(name, seconds, layers, peak):
    mix = np.zeros(round(seconds*RATE))
    for start, voice in layers:
        i = round(start*RATE)
        n = min(len(voice), len(mix)-i)
        mix[i:i+n] += voice[:n]
    fade = min(len(mix)//2, round(.045*RATE))
    mix[-fade:] *= np.linspace(1, 0, fade)
    mix *= peak/np.max(np.abs(mix))
    sf.write(OUT / (name+'.ogg'), mix, RATE, format='OGG', subtype='VORBIS')


# The same three notes move between an even, grounded pulse, a slowly answered
# phrase, and an open upper octave. Leave breathing space across each loop seam.
for name, base, pitches, beats, attack in [
    ('bankside-lesson', 196, [0, 2, 7, 4, 2, 0, -5, 0, 2, 4, 0], [1, 3, 6, 9, 12, 15, 18, 20, 22, 25, 28], .012),
    ('margin-answered', 196, [7, 2, 0, -5, 0, 2, 7, 9, 7, 4, 2], [1, 3, 5, 10, 13, 15, 19, 21, 24, 27, 29], .085),
    ('far-shore', 220, [0, 2, 7, 12, 14, 9, 7, 14, 12, 9, 7], [1, 3, 6, 10, 12, 15, 18, 22, 24, 26, 29], .18),
]:
    layers = []
    for i, (pitch, at) in enumerate(zip(pitches, beats)):
        hz = base*2**(pitch/12)
        layers += [(at, tone(hz, 4, .88, attack)), (at+.19, .16*tone(hz, 4, 1.4, attack))]
        if i % 3 == 0:
            layers.append((at, .31*tone(base/2 if i % 2 == 0 else base*.75, 5.5, 1.7, .11)))
    print_cue(name, 35, layers, .45)


def knock(freq):
    return tone(freq, .36, .075, .0015) + .42*tone(2.69*freq, .36, .035, .001)

paper = [(0, .5*rub(.4, 3, .035, .09)), (.15, rub(.45, 5, .033, .11))]
print_cue('chronicle-seal', .65, [(0, knock(121)), (.035, .18*rub(.4, 7, .004, .055))], .62)
print_cue('sluice-knock', .82, [(0, knock(207)), (.11, .28*knock(207)), (.04, .23*tone(310, .7, .17))], .62)
print_cue('furrow-water', 1.5, [(0, rub(1.45, 26, .17, .55)), (.2, .16*rub(.9, 4, .09, .4))], .42)
print_cue('map-brush', .9, [(0, rub(.44, 4, .05, .08)), (.32, .6*rub(.48, 6, .05, .11))], .38)
print_cue('gate-shut', 1.4, [(0, rub(.68, 56, .13, .24)), (.48, 1.4*knock(87)), (.5, .52*tone(59, .88, .27))], .59)
print_cue('manuscript-fold', .8, paper, .46)
print_cue('heir-page', 1.05, [(.05, rub(.6, 5, .07, .13)), (.42, .4*rub(.48, 2, .04, .085))], .42)
print_cue('shore-footfall', 1.3, [(.37, knock(91)), (.405, .47*rub(.48, 13, .006, .07)), (.61, .2*rub(.67, 24, .08, .24))], .59)
print_cue('sky-parcel', 1.0, paper + [(.45, .8*knock(147)), (.62, .38*knock(194))], .52)
# The near-silent wrapping rustle starts the shot. Each material touches down
# when its inspection animation begins (bronze/stone .55s, knot opening .8s).
unwrapping = [(0, .12*rub(.48, 7, .045, .13))]
print_cue('wedge-touch', 1.57, unwrapping + [(.55, knock(158)), (.61, .54*tone(457, .74, .12)), (.92, .38*rub(.4, 6, .06, .08))], .57)
print_cue('root-beads', 1.82, unwrapping + [(.65, .24*rub(.4, 9, .03, .11)), (.8, knock(360)), (.955, .7*knock(305)), (1.11, .4*knock(421))], .49)
print_cue('paired-bronze', 1.8, unwrapping + [(.55, tone(628, .9, .21, .001)), (.74, tone(879, 1., .29, .001)), (.743, .53*tone(1361, .85, .25, .001))], .47)
