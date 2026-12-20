"""The lost herbalist. Render with py -3.10 -B tools/score/rescue_music.py."""
import numpy as np

from chamber import Chamber, LU
from ensemble import clock, TAU
from grand import THEME, phrase
from grand_films import strike


def ruan(s, at, key, level, pan, damping=1):
    """Round lute with a moving pick position and a lightly stopped bridge."""
    t = clock(2.7/damping)
    f = 440*2**((key-69)/12)
    p = TAU*f*(t+.00067*(1-np.exp(-31*t)))
    pick = s.rng.uniform(.25, .34)*np.pi
    x = np.zeros_like(t)
    for i in range(1, 13):
        body = 1+.56*np.exp(-.5*((i*f-435)/109)**2)
        weight = body*np.sin(i*pick)/i**1.31
        tone = np.sin(i*p*(1+.000085*i*i)+.24*i)
        x += weight*tone*np.exp(-damping*(2.4+.22*i+.13*i*i)*t)
    s.add(at, x*np.minimum(t/.004, 1), level, pan)


def lamplight():
    # 灯下辨青痕. Twenty bars of 3/4. The thumb and index alternate at the
    # stove, leaving the third beat open as Wen Heng stills Lu's scabbard.
    step = .44
    bar = 6*step
    s = Chamber(20*bar, 5071)
    bass = [43, 40, 36, 38, 43, 47, 45, 38, 40, 47, 36, 43,
            45, 40, 36, 38, 43, 47, 45, 38]
    for i, root in enumerate(bass):
        t = bar*i
        ruan(s, t+.01, root, .244, .21, .78)
        if i not in (3, 7, 15, 19):
            delay = 1.52 if i in (5, 9, 14) else 2
            ruan(s, t+delay*step, root+7, .134, .28)
            if i % 4 != 1:
                ruan(s, t+step*4.03, root+12, .111, .29, 1.39)
        if 3 <= i < 18:
            s.line(t+.07, root, bar+.24, .059, -.05, 'silk', .52)
        if i in (3, 7, 11, 15, 19):
            s.qin(t+step*3.1, root+19, .127, .47, harmonic=True)

    # A small turn on the qin. In the answer Lu's four pitches are stretched
    # over the bar line. At the middle cadence a flute takes the turn higher.
    s.melody(.09, step, [
        (59, 2), (62, 1), (64, 2), (62, 1), (59, 3), (55, 2), (None, 1),
        (52, 2), (55, 1), (59, 2), (57, 1), (57, 2), (54, 1), (50, 3),
    ], .278, 'qin', -.32, -.13)
    s.melody(4*bar+.13, step, zip(LU, [3, 1, 2, 5]), .133, 'flute', .09)
    s.melody(5*bar+step*4, step, [
        (54, 1), (55, 1), (57, 3), (64, 1), (62, 2), (57, 4),
    ], .251, 'qin', -.28, .21)
    s.melody(7*bar+step*4, step, [
        (57, 1), (59, 1), (64, 2), (67, 1), (71, 2), (69, 1),
        (66, 4), (62, 2), (64, 3), (67, 1), (64, 2), (62, 4),
    ], .138, 'flute', .14)
    for i, key in enumerate([55, 54, 52, 50]):
        s.qin((8+i)*bar+.14, key, .193, -.32, .18)
    s.melody(12*bar+.07, step, [
        (57, 3), (59, 1), (64, 2), (67, 3), (64, 2), (59, 1),
        (60, 3), (59, 1), (55, 2), (57, 4),
    ], .097, 'silk', -.18, -.32)
    s.melody(14*bar+step*2, step, [
        (67, 1), (71, 1), (67, 2), (66, 2), (64, 1), (62, 3),
    ], .162, 'qin', .31)
    s.melody(16*bar+.12, step, [
        (59, 2), (62, 1), (64, 1), (67, 2), (66, 3), (62, 2), (59, 1),
        (57, 3), (55, 1), (52, 2), (50, 4),
    ], .262, 'qin', -.28, -.16)
    s.line(18*bar+.14, 64, bar*.96, .072, .18, 'flute', .5)
    s.line(19*bar, 62, bar+.41, .061, .18, 'flute', .38)
    s.write('herb-lamplight', room=.53)


def trail():
    # 雾里三声. A 3+2 tread under Lu's unfinished descent. The third bell
    # reaches the listener late. Its echo passes through the trees to the left.
    step = .46
    bar = 10*step
    s = Chamber(12*bar, 5072)
    for i, (low, high) in enumerate([
        (35, 54), (35, 55), (40, 54), (35, 50),
        (43, 59), (42, 57), (40, 55), (35, 54),
        (36, 55), (35, 54), (42, 52), (35, 47),
    ]):
        t = i*bar
        s.line(t, low, bar+.44, .082, -.09, 'silk', .83)
        s.line(t+step*1.6, high, bar*.84, .047, .31, 'silk', 1.1, -.26)
        if i not in (0, 3, 11):
            for j, pos in enumerate((0, 1.5, 6) if i < 7 else (0, 3, 6, 7.5)):
                key = low+(7 if j % 2 else 12)
                ruan(s, t+pos*step+.08, key, .188 if j == 0 else .123, -.39, 1.31)
        if 5 <= i < 10:
            s.swell(t+step*3, step*3, low+7, .079, True, -.22)
            strike(s, t+step*6, high-12, .154, 'stone', .29)

    for i, delays, gain, side in [
        (0, (.3, 2.2, 5.65), .194, 1),
        (4, (1, 3, 5.48), .145, -1),
        (8, (.24, 1.67, 3.7), .157, 1),
    ]:
        for j, pitch in enumerate(LU[:3]):
            t = i*bar+step*delays[j]
            pan = (.39, -.37, .25)[j]*side
            strike(s, t, pitch, gain*(1-.11*j), 'chime', pan)
            strike(s, t+.41, pitch, gain*.24, 'chime', -pan)
        s.qin(i*bar+step*8.24, LU[-1]-12, .213, -.27, -.53)
    s.melody(bar+.17, step, [
        (59, 4), (60, 1), (59, 3), (None, 2),
        (54, 3), (55, 2), (59, 1), (57, 3), (None, 1), (54, 6),
    ], .103, 'flute', -.18, -.56)
    s.melody(3*bar+step*4, step, [
        (50, 2), (54, 1), (55, 3), (47, 4),
    ], .187, 'qin', .27, .32)
    s.melody(5*bar+.07, step, [
        (62, 3), (64, 1), (66, 4), (None, 2),
        (67, 3), (66, 1), (64, 2), (59, 3), (None, 1),
        (60, 2), (59, 2), (54, 4),
    ], .092, 'silk', -.13, -.41)
    s.melody(8*bar+step*5, step, [
        (64, 3), (67, 2), (66, 3), (62, 2), (59, 4), (None, 1),
        (57, 3), (54, 2), (52, 3),
    ], .103, 'flute', .16)
    s.melody(10*bar+step*6, step, zip([n-12 for n in LU], [3, 1, 3, 5]),
             .216, 'qin', -.22, -.26)
    # Put the Vorbis boundary on a quiet part of the final qin resonance.
    # The hall folds this pickup back onto the first bar after mixing.
    s.audio = np.roll(s.audio, 5026, axis=0)
    s.write('bell-trail', room=.94)


def home():
    # 药篓下山. Two easy steps in 6/8, D gong. The fourth phrase turns back
    # towards the ferry before the title tune opens out over the valley.
    step = .355
    bar = 6*step
    s = Chamber(24*bar, 5073)
    chords = {
        'D': (38, 50, 57, 66), 'G': (43, 50, 59, 62), 'A': (45, 52, 57, 64),
        'B': (35, 47, 54, 62), 'E': (40, 52, 59, 67), 'F': (42, 49, 57, 64),
    }
    for i, chord in enumerate('DGBAGEDA' 'BFEGGBEA' 'DGDAEGAD'):
        t = bar*i
        low, mid, fifth, high = chords[chord]
        s.line(t, low, bar+.34, .074, .07, 'silk', .36)
        if i < 4 or 12 <= i < 22:
            s.line(t+.072, fifth, bar+.2, .047, -.38, 'silk', .48)
        if i in (7, 15, 23):
            s.qin(t+.04, mid, .224, -.28, .12)
            continue
        for j, key in enumerate([mid, fifth, high, fifth]):
            delay = [0, 2, 3, 5][j] if i % 2 == 0 else [0, 1, 3, 4][j]
            s.pluck(t+step*delay+.027, key, (.256, .143, .181, .112)[j], -.33, 1.16)
        if 4 <= i < 12 or 16 <= i < 20:
            ruan(s, t+step*3.09, low+12, .153, .37)

    s.melody(.04, step, [
        (66, 2), (69, 1), (74, 3), (71, 2), (69, 1), (67, 2), (66, 1),
        (62, 2), (64, 1), (66, 3), (64, 4), (None, 2),
        (67, 3), (69, 2), (71, 1), (69, 1), (67, 2), (64, 3),
        (62, 2), (64, 1), (66, 2), (62, 1), (57, 4),
    ], .149, 'flute', .16, -.42)
    s.melody(7*bar+step*4, step, [
        (54, 1), (57, 1), (59, 3), (62, 2), (64, 1),
        (66, 2), (64, 1), (57, 3), (59, 2), (62, 1), (64, 3), (62, 5),
    ], .117, 'silk', .12)
    s.melody(12*bar+.08, step, zip(LU, [3, 2, 1, 5]), .143, 'flute', .2)
    s.melody(13*bar+step*4, step, [
        (54, 1), (59, 1), (64, 2), (67, 1), (71, 3), (69, 3), (64, 2),
    ], .235, 'qin', -.15)
    phrase(s, 16*bar+.04, step*1.5, THEME[:17], 'silk', .121)
    s.melody(18*bar+.16, step, [
        (74, 3), (69, 2), (66, 1), (64, 4), (None, 2),
        (64, 2), (67, 1), (71, 3), (69, 2), (67, 1), (62, 3),
        (64, 2), (66, 1), (69, 2), (64, 1), (62, 5),
    ], .138, 'flute', .29)
    for j, pitch in enumerate((50, 57, 62, 66, 69)):
        s.pluck(23*bar+step*(3.5+.43*j), pitch, .188-j*.017, .26)
    # Place the loop seam between oscillations of the ringing zither.
    s.audio = np.roll(s.audio, 1336, axis=0)
    s.write('basket-home', room=.71)


if __name__ == '__main__':
    lamplight()
    trail()
    home()
