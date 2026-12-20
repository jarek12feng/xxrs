"""Two interactive pages after the gate. Render the stereo loop masters."""
import numpy as np

from chamber import Chamber, LU
from ensemble import clock, TAU
from grand import THEME, VOICES, phrase
from grand_films import voices


def ruan(s, at, key, gain, pan):
    """Short fretted double strokes with a hollow body resonance."""
    t = clock(2.6)
    hz = 440 * 2**((key-69)/12)
    p = TAU * hz * (t + .00024*(1-np.exp(-48*t)))
    x = sum(a*np.exp(-(1.9 + k*.64)*t)*np.sin(k*p + .21*k)
            for k, a in enumerate([1, .55, .33, .095, .19, .091, .06], 1))
    x += .14*np.sin(242*TAU*t)*np.exp(-24*t)
    s.add(at, x*np.minimum(t*214, 1), gain, pan)


def manuscript():
    # The brush pauses after the first two strokes. Three beats per bar,
    # just over five full bars before the other player answers.
    s = Chamber(54, 682)
    bar = 2.25
    for i, name in enumerate('BBGEDGFA' 'BDGAEGSA' 'GDBAEGFB'):
        t = i*bar
        bass, root, fifth, top = VOICES[name]
        if i < 4 or i >= 20:
            ruan(s, t+.11, root, .27, -.36)
            if i % 2 == 0:
                ruan(s, t+.31, root+7, .18, -.31)
            s.qin(t+1.25, fifth+12, .14, .32, harmonic=True)
        else:
            s.line(t, bass, bar+.28, .084, -.09, 'silk', .44)
            ruan(s, t+.03, root, .182, -.42)
            ruan(s, t+.84, fifth, .115, -.25)
            if i % 4 != 3:
                s.qin(t+1.53, top, .14, .37, -.18)
        if 12 <= i < 19:
            s.line(t+.07, fifth, bar+.18, .062, .4, 'ah', .65)
    s.melody(.88, .375, [(66,3),(64,1),(62,4),(None,2),(59,2),(57,3),(59,4)],
             .225, 'qin', .09)
    phrase(s, 8.25, .375, '3-2-1--- b--a1--- 2---..12 3-5-2---', 'silk', .131, -12)
    s.melody(13.75, .375, [(71,1),(69,2),(66,3),(None,2),(64,2),(62,3)],
             .126, 'flute', .32)
    phrase(s, 21, .375, 'b--12-3- 5-----.. 6-535--- 3---.12-', 'flute', .147)
    phrase(s, 30, .375, '2---a-b- 1--25--- 3-2-1-b- a---b---', 'silk', .146)
    s.melody(37.5, .375, [(74,2),(76,1),(78,3),(76,2),(74,4)], .135, 'flute', .26)
    s.line(42.4, 47, 5.4, .09, -.1, 'silk', .77)
    s.melody(45.68, .375, [(59,2),(62,2),(64,5),(None,3),(66,2),(64,1),(62,4)],
             .221, 'qin', .13)
    s.write('last-manuscript', room=.43)


def reply():
    # A boat comes back with a token, heard on the human side of the river.
    # The old four-note descent returns in reverse above a rowing rhythm.
    s = Chamber(57.6, 747)
    for i, name in enumerate('GDEABGSD' 'BGEADGSA' 'DGBABGSD'):
        t = i*2.4
        bass, root, fifth, top = VOICES[name]
        if i < 20:
            s.line(t, root, 2.61, .077, -.32, 'silk', .52)
            s.line(t+.22, fifth, 2.3, .058, .31, 'silk', .64)
        if 7 <= i <= 19:
            s.swell(t, 2.4, bass, .124, False, -.14)
            ruan(s, t+1.19, root, .184, -.31)
        if i % 4 != 3:
            for j, note in enumerate((root, fifth, top, fifth+12)):
                s.pluck(t+.15+j*.17, note, .254-.026*j, -.52+.31*j)
        if i in (2, 6, 10, 14, 18):
            s.qin(t+1.42, fifth+19, .126, .37, harmonic=True)
    s.melody(.35, .4, zip(reversed(LU), (1, 1, 3, 4)), .177, 'flute', .25)
    s.melody(4.98, .4, [(69,2),(71,1),(74,4),(71,2),(69,1),(66,4)], .155, 'silk', -.2)
    s.melody(10.46, .4, [(64,2),(67,2),(69,3),(71,1),(67,2),(64,4)], .16, 'flute', .25)
    s.swell(16.14, 3.06, 38, .144, True, .08)
    phrase(s, 19.2, .3, '3-5-6--- 7--65-3- 2-356--- 5---..12', 'silk', .146)
    phrase(s, 24, .3, 'b-1-2--- 1---..ab 1---a-b- 2-------', 'horn', .09, -12)
    phrase(s, 28.8, .3, '6--75-3- 2--35--- 6-7-8--- 7-6-5---', 'flute', .17)
    voices(s, 35.94, 2.41, (45, 57, 64), .076, 'ah', .48)
    phrase(s, 38.4, .3, THEME[:35], 'silk', .155)
    phrase(s, 39.6, .3, '5---6--- 5---3--- 2---1---', 'flute', .085, 12)
    s.melody(48.62, .4, zip(LU, (2, 1, 2, 4)), .21, 'qin', -.17)
    s.line(49.22, 50, 5.04, .103, .3, 'silk', .8)
    s.qin(53.33, 62, .222, -.2, -.07)
    s.qin(55.27, 74, .138, .29, harmonic=True)
    s.write('sky-reply', room=.75)


if __name__ == '__main__':
    manuscript()
    reply()
