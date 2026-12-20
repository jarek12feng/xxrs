"""Eight film scores with distinct entrances, timed to the animation in seconds."""
from concurrent.futures import ProcessPoolExecutor

import numpy as np

from ensemble import TAU, clock
from grand import Hall, THEME, FLIGHT, REALM, VOICES, chord, phrase


def voices(s, at, length, keys, level, section='silk', attack=.26):
    for i, key in enumerate(keys):
        pan = -.42 + .84*i/(len(keys)-1)
        s.line(at, key, length, level, pan, section, attack)


# Inharmonic modes of tuned stone, a small struck chime and a large temple bell.
# Each tuple gives the relative frequency, amplitude and decay per second.
MODES = {
    'stone': ((1, 1, 2.9), (1.012, .26, 3.5), (1.84, .45, 5.6), (3.16, .22, 8), (5.43, .14, 15)),
    'chime': ((1, 1, 1.34), (2.003, .4, 2), (2.76, .25, 2.9), (4.11, .17, 4), (6.38, .09, 8)),
    'bronze': ((.5, .55, .62), (1, 1, .48), (1.008, .68, .5), (1.49, .4, .83),
               (2.07, .34, 1.5), (2.9, .28, 1.9), (4.72, .23, 2.7), (8.12, .14, 4)),
}


def strike(s, at, key, level, material, pan=0):
    t = clock({'stone': 1.8, 'chime': 4, 'bronze': 8}[material])
    phase = TAU * 440 * 2**((key-69)/12) * t
    tone = sum(g * np.sin(r*phase) * np.exp(-d*t) for r, g, d in MODES[material])
    attack = .016 if material == 'bronze' else .002
    s.add(at, tone*np.minimum(t/attack, 1)*np.minimum((t[-1]-t)/.16, 1), level, pan)


def opening(s):
    # A solitary high flute above the boat. Its second call comes from the far bank.
    s.line(.38, 81, 1.67, .185, -.23, 'flute', .29, -.45)
    s.line(2.03, 78, .43, .14, -.19, 'flute', .075)
    s.line(2.42, 76, 1.36, .16, -.15, 'flute', .08)
    s.line(3.23, 69, 1.52, .082, .54, 'flute', .34)
    s.line(4.68, 66, .79, .076, .46, 'flute', .18)
    s.swell(2.8, 3.95, 50, .081, True, .12)
    s.pluck(5.64, 57, .38, -.4, .83)
    s.pluck(6.45, 66, .27, .24)
    voices(s, 7.22, 3.72, [43, 50, 59, 69], .083, attack=.92)
    phrase(s, 7.59, .36, '2-35 6--- 5-3- 2---', 'flute', .172)
    voices(s, 10.71, 2.61, [45, 52, 62, 69], .117, attack=.72)
    s.swell(10.42, 2.84, 45, .135, True, -.27)
    # The outline of the gate appears. Only now state the title motif in full.
    s.bell(13.38, 62, .31)
    phrase(s, 13.38, .29, THEME[:35], 'silk', .32)
    for i, key in enumerate('DGBD'):
        at = 13.32 + 2.32*i
        chord(s, at, key, 2.32, .149, i in (0, 3))
        s.line(at+.12, VOICES[key][1], 2.21, .144, .17, 'horn', .32)
    s.pluck(22.87, 74, .33, .24)


def foundation(s):
    # The orbit starts with a low plucked string. The hands accelerate separately.
    for at, key, gain in [(.19, 43, .83), (1.12, 50, .46), (1.96, 55, .6),
                          (2.58, 59, .42), (3.15, 50, .65), (3.72, 62, .38)]:
        s.pluck(at, key, gain, -.33 if key < 55 else .32, .85)
    s.swell(1.65, 3.75, 43, .095, True, -.12)
    for i, notes in enumerate([(43, 50, 59, 62, 67, 62), (40, 47, 59, 64, 67, 71),
                               (45, 52, 57, 64, 69, 76), (50, 57, 62, 66, 69, 74)]):
        start, end = (4.19, 6.31, 7.94, 9.24, 10.46)[i:i+2]
        for j, pitch in enumerate(notes):
            s.pluck(start+(end-start)*j/6, pitch, .52 if j%3 == 0 else .34, .36*(-1)**j, 1.65)
        s.line(start, notes[0], end-start+.12, .123+i*.021, 0, 'silk', .18)
    s.line(6.37, 71, 1.57, .15, .25, 'silk', .43)
    s.line(8.04, 69, 2.39, .2, .19, 'silk', .26)
    s.drum(10.79, 58, .66)
    voices(s, 10.77, 3.06, [31, 43, 50, 59], .147)
    voices(s, 13.69, 3.53, [38, 50, 57, 66], .155)
    phrase(s, 10.83, .39, '6--5 3-2- 1-25 1---', 'horn', .257)
    for i, n in enumerate([67, 71, 74, 81, 78, 74]):
        s.pluck(13.51+i*.522, n, .437-i*.028, .36-i*.12)


def well(s):
    # Three stone strikes sink by semitones. Delayed replies cross the shaft.
    for at, key, pan in [(.14, 56, -.52), (1.46, 55, .42), (2.94, 54, -.25), (4.19, 47, .17)]:
        strike(s, at, key, .45, 'stone', pan)
        strike(s, at+.37, key-12, .179, 'stone', -pan)
    s.line(.56, 35, 4.49, .111, 0, 'silk', 1.3, .54)
    s.line(2.68, 48, 2.37, .067, .27, 'ah', .72)
    s.drum(5.21, 44, .65)
    voices(s, 5.16, 3.4, [35, 42, 54], .144, 'horn', .51)
    voices(s, 5.37, 3.03, [59, 60], .095, 'ah', .98)
    s.swell(6.22, 2.31, 42, .13, True, .18)
    voices(s, 8.64, 2.78, [47, 54, 62, 71], .136, 'ah', .15)
    for i, key in enumerate([71, 78, 86]):
        strike(s, 8.79+i*.54, key, .246-i*.045, 'stone', .42-i*.39)


def nascent(s):
    # A broken drum roll falls away before the infant soul is revealed.
    for base, weight in [(.12, 1), (2.29, .86), (4.41, 1.08)]:
        for j, dt in enumerate([0, .19, .57, 1.18, 1.37, 1.54]):
            s.drum(base+dt, [47, 81, 64, 53, 107, 86][j],
                   weight*[.82, .31, .55, .64, .27, .36][j], .36*(-1)**j)
    for i, pitch in enumerate([52, 47, 40]):
        s.line(.39+i*2.12, pitch, 1.69, .217, .12, 'horn', .127, .72)
    for j in range(7):
        s.drum(6.21+.131*j, 111-j*8, .21+j*.044, -.38+j*.12, True)
    # Leave the 7.3 s crack exposed. No drum or low chord under the first high voice.
    s.line(9.09, 76, 3.03, .237, -.19, 'ah', .35)
    s.line(10.12, 71, 3.59, .17, .46, 'ah', .51)
    s.line(11.09, 67, 4.78, .18, -.43, 'ah', .39)
    voices(s, 12.1, 3.94, [40, 47, 59], .122, attack=.73)
    s.line(12.29, 78, 1.28, .189, -.15, 'ah')
    s.line(13.51, 79, 2.41, .195, -.1, 'ah')
    for i, notes in enumerate(([36, 48, 55, 64], [38, 50, 57, 66], [40, 47, 55, 64])):
        at = 16.03+2.59*i
        voices(s, at, 2.87, notes, .143)
        voices(s, at+.09, 2.78, [notes[2]+12, notes[3]+12], .127, 'ah')
    phrase(s, 16.18, .315, '5--3 2-1- 2--- 3-56 5-32 3---', 'flute', .232, 12)
    phrase(s, 17.45, .315, '5--3 2-1- 2--- 3-56 3---', 'horn', .186)


def gate(s):
    # Bronze tolls and a low syllabic response under the climb.
    strike(s, .24, 45, .459, 'bronze', -.31)
    voices(s, 1.28, 2.85, [33, 45, 52], .139, 'ah', .73)
    strike(s, 4.87, 40, .399, 'bronze', .36)
    voices(s, 5.57, 3.46, [28, 40, 47, 55], .152, 'ah', .66)
    for i, pitch in enumerate([45, 47, 48, 52]):
        at = 9.56+i*1.1
        s.line(at, pitch, 1.08, .227, -.24, 'horn', .18)
        s.line(at+.05, pitch+12, 1.09, .137, .21, 'ah', .26)
    s.swell(11.82, 2.62, 40, .167, True, .12)
    strike(s, 14.67, 45, .423, 'bronze')
    voices(s, 14.56, 4.62, [33, 45, 52, 60], .156, 'horn', .32)
    voices(s, 14.82, 4.12, [57, 64, 69], .134, 'ah', .48)
    s.line(16.78, 72, 1.98, .165, -.12, 'silk', .63)


def ascend(s):
    # A broad fanfare in three, then a single zither looking back at the boat.
    phrase(s, .16, .405, '5-15 6-7- 8--- 7-65 3-2- 1---', 'horn', .343)
    for j, key in enumerate('DGAD'):
        at = .12+j*2.43
        bass, low, mid, top = VOICES[key]
        voices(s, at, 2.54, [bass, low, mid, top+12], .132, attack=.105)
        s.drum(at, 61, .52)
        s.line(at+.87, top, 1.34, .174, .41, 'silk', .16)
        s.line(at+1.63, mid, .67, .124, -.29, 'horn', .085)
    phrase(s, 10.26, .303, THEME[:17], 'pluck', .56)
    # The two steps lift off separately, with the whole ensemble arriving at 20.5.
    for t, root in [(15.57, 43), (16.73, 45)]:
        s.line(t, root, 20.47-t, .132, -.29 if root == 43 else .29, 'silk', .63)
    voices(s, 18.05, 2.38, [52, 57, 62, 69], .136, 'ah', .68)
    s.swell(18.63, 1.84, 45, .207, True, 0)
    s.drum(20.61, 49, .81)
    s.bell(20.74, 62, .28)
    for j, key in enumerate('GAD'):
        at = 20.53+1.48*j
        chord(s, at, key, (1.48, 1.48, 2.51)[j], .225, True)
        s.line(at, VOICES[key][1], 1.72, .195, .28, 'horn', .112)
    phrase(s, 20.62, .37, '6-78 9-75 8-----', 'silk', .362)
    phrase(s, 20.66, .37, '3-25 2-35 1-----', 'horn', .277)
    s.line(24.39, 81, 1.19, .15, .27, 'flute', .31)
    s.line(25.54, 74, 1.44, .139, -.24, 'flute', .12)
    # Only the hall tail remains under the water drop at 28 s.


# Retain the two alternate cuts and the short first-flight travel cue.
def passage(s, at, end, harmony, notes, solo, power, choir=False):
    bars = len(harmony)
    bar = (end-at) / bars
    phrase(s, at+.03, bar/8, notes, solo, power*1.85)
    for j, key in enumerate(harmony):
        t = at + j*bar
        chord(s, t, key, bar, power, choir)
        for i, pitch in enumerate(VOICES[key][1:]):
            s.pluck(t+.06+bar*i/6, pitch, power*3, .31 if i%2 else -.32, 1.32)


def build(s, at, key='S', power=1):
    s.swell(at-2.35, 2.25, VOICES[key][1], .065*power, True, .12)
    for i, n in enumerate(VOICES[key] + (69, 74)):
        s.pluck(at-1.8+i*.27, n, (.23+.12*i)*power, -.5+i*.19, 2.1)
    s.cloud(at+.14, power)


def flight(s, first=False):
    if first:
        s.cloud(.025, .64)
        passage(s, 0, 5.85, 'DGB', FLIGHT[:26], 'flute', .18)
        s.bell(5.85, 62, .26)
        passage(s, 5.85, 8.41, 'D', '5-321---', 'silk', .149)
        return
    passage(s, .04, 6, 'DG', FLIGHT[:17], 'flute', .128)
    build(s, 6, power=.76)
    passage(s, 6, 9, 'S', '5--6-78-', 'silk', .154)
    s.cloud(9.1, .9)
    passage(s, 9, 14.15, 'GD', '7-6-5-32 5-------', 'flute', .177, True)


def golden_alternate(s):
    passage(s, .23, 11.1-.52, 'BGS', 'b---1--- 2--31--- a-------', 'silk', .108)
    build(s, 11.1, power=.9)
    s.bell(11.1+.18, 50, .43*.9)
    passage(s, 11.1, 19, 'DGSD', REALM[36:], 'horn', .185, True)


CUTS = dict(opening=25, foundation=18, golden=20, nascent=25, wall=15, well=12,
            gate=20, ascend=30, first=9)


def render(kind):
    s = Hall(CUTS[kind], seed=107+CUTS[kind])
    if kind in ('wall', 'first'):
        flight(s, first=kind == 'first')
    else:
        scores = dict(opening=opening, foundation=foundation, golden=golden_alternate,
                      nascent=nascent, well=well, gate=gate, ascend=ascend)
        scores[kind](s)
    s.master('grand-first-flight' if kind == 'first' else 'cinema-grand-'+kind)


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(render, CUTS))
