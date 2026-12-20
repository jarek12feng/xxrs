"""Suspicions deepen at the station; the last note changes under the lamp."""
from chamber import Chamber, SU
from grand_films import strike, voices


def mist(stage):
    s = Chamber(42, 534+stage)
    # A three-note question. At the empty station the return is too low.
    # The lamp finally supplies the missing tonic.
    if stage == 0:
        s.melody(.31, .57, [(71, 2), (72, 1), (66, 4)], .251, 'qin', -.29)
        s.line(2.43, 47, 4.32, .081, .27, 'silk', .86)
    elif stage == 1:
        for i, n in enumerate([47, 48, 42]):
            strike(s, .2+i*1.16, n, .369, 'stone', .49*(-1)**i)
            strike(s, .81+i*1.16, n+12, .133, 'stone', -.49*(-1)**i)
        s.swell(.76, 4.19, 35, .111, True, .24)
    else:
        voices(s, .13, 5.71, [40, 47, 55], .081, 'ah', .83)
        s.melody(1.12, .76, [(71, 1), (72, 1), (66, 2), (64, 2)], .124, 'flute', .12)
    # The same question appears in a different register and rhythm in each room.
    for i, root in enumerate([(40, 47, 45, 40, 36, 47), (35, 36, 42, 35, 40, 35),
                              (40, 43, 36, 45, 43, 40)][stage]):
        at = 5.4+i*5.84
        if stage == 0:
            s.qin(at, root+12, .246, -.16)
            s.qin(at+2.39, root+19, .144, .36, harmonic=True)
            s.line(at+.4, root, 4.63, .077, .14, 'silk', .84)
        elif stage == 1:
            s.line(at, root, 5.91, .108, .12, 'silk', .56)
            for j, delay in enumerate([.12, .75, 2.14, 3.06, 4.92]):
                strike(s, at+delay, root+(12 if j%2 else 19), .194 if j == 0 else .12,
                       'stone', .4*(-1)**(i+j))
        else:
            voices(s, at, 5.79, [root, root+7], .076, attack=.89)
            s.qin(at+.7, root+24, .187, -.21, harmonic=True)
            s.qin(at+3.41, root+19, .164, .27)
    if stage == 0:
        s.melody(10.25, .77, [(59, 3), (60, 2), (54, 4), (None, 2), (57, 1), (59, 4)], .122, 'silk', -.23)
        s.melody(26.15, .63, [(71, 1), (72, 2), (66, 4), (67, 2), (64, 3)], .117, 'flute', .29)
        s.qin(37.67, 59, .219, -.28, .48)
    elif stage == 1:
        s.melody(6.84, .72, [(59, 3), (60, 2), (54, 5), (None, 1), (55, 1), (54, 2)], .123, 'horn', -.24)
        s.melody(19.06, .59, [(66, 3), (60, 1), (59, 5), (None, 2), (54, 2), (52, 4)], .144, 'silk', .19)
        s.swell(30.3, 5.12, 40, .099, True, -.18)
        s.line(34.67, 60, 4.36, .085, .34, 'ah', .72)
    else:
        s.melody(8.26, .96, [(59, 3), (62, 1), (67, 3), (64, 4), (60, 3)], .126, 'silk', -.18)
        s.melody(23.18, .81, [(69, 2), (71, 2), (72, 2), (71, 4), (67, 2), (66, 2), (64, 5)], .139, 'flute', .19)
        s.qin(38.43, 76, .12, .36, harmonic=True)
    s.write(['mist-letter', 'mist-station', 'mist-lamp'][stage], room=(.62, .91, .77)[stage])


def reunion():
    # Give even a short greeting the first three pitches of Su's call.
    s = Chamber(48, 550)
    s.melody(.16, .39, zip(SU, [1, 1, 2, 2, 1, 4]), .188, 'flute', -.19)
    s.melody(4.53, .43, [(62, 1), (64, 2), (67, 3), (69, 1), (71, 3)], .229, 'qin', .23)
    for j, root in enumerate([43, 40, 45, 38, 43, 38, 40, 36, 45, 38, 43, 43]):
        t = j*4
        if j != 0:
            s.line(t, root, 4.21, .085, -.23, 'silk', .62)
        s.qin(t+.72, root+12, .248, .21)
        s.pluck(t+1.58, root+19, .164, -.38)
        if j not in (2, 5, 11):
            s.qin(t+2.67, root+24, .136, .21, harmonic=True)
        if 4 <= j <= 9:
            s.line(t+.47, root+7, 3.64, .07, .33, 'silk', .4)
    s.melody(8.33, .63, [(64, 2), (69, 1), (71, 1), (69, 3), (66, 2), (62, 3)], .138, 'silk', -.14)
    s.melody(16.41, .57, zip(SU, [2, 1, 2, 1, 3, 4]), .168, 'silk', .18)
    s.melody(19.47, .57, [(62, 2), (66, 2), (69, 1), (66, 2), (64, 4)], .122, 'flute', -.31)
    s.melody(26.8, .66, [(71, 2), (72, 2), (67, 3), (64, 2), (69, 4), (66, 2), (62, 3)], .146, 'flute', .13)
    s.melody(39.89, .53, zip([n-12 for n in SU], [1, 1, 2, 1, 2, 4]), .224, 'qin', -.21)
    s.write('long-reunion')


if __name__ == '__main__':
    for location in range(3):
        mist(location)
    reunion()
