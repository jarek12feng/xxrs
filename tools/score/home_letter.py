"""Four visits with Lu Chi. Keep his falling four notes, change who answers."""
from chamber import Chamber, LU


def ferry():
    # A quick pickup on a bright string. The call skips across the river.
    s = Chamber(54, 322)
    for i, root in enumerate([40, 43, 38, 45, 40, 36, 43, 38, 45, 40, 43, 38, 36, 43, 38, 40]):
        t = i*3.375
        s.pluck(t+.09, root+12, .39, -.31, 1.36)
        s.pluck(t+.65, root+19, .27, .26, 1.74)
        s.qin(t+1.77, root+12, .18, .29)
        if i%4 != 3:
            s.pluck(t+2.61, root+24, .216, -.24, 1.48)
        if 3 <= i < 13:
            s.line(t+.09, root, 3.51, .091, .19, 'silk', .41)
        if i in (2, 6, 10, 14):
            s.qin(t+2.92, root+31, .118, .37, harmonic=True)
    s.melody(.43, .375, zip(LU, [2, 1, 1, 4]), .191, 'flute', .18)
    s.melody(3.91, .375, [(62, 1), (67, 1), (69, 3), (67, 1), (64, 1), (62, 4)], .161, 'flute', .16)
    s.melody(10.41, .375, [(57, 1), (59, 1), (62, 2), (64, 2), (59, 2)], .247, 'qin', -.22)
    s.melody(14.02, .5625, [(71, 2), (69, 1), (67, 2), (64, 3), (67, 1), (69, 2),
                             (74, 1), (71, 2), (69, 1), (67, 3)], .146, 'silk', -.12)
    s.melody(25.87, .375, zip(LU, [1, 2, 3, 3]), .28, 'qin', .19)
    s.melody(30.69, .375, [(64, 2), (67, 1), (69, 1), (71, 5), (None, 1),
                            (74, 2), (71, 2), (67, 4), (69, 2), (66, 2), (62, 4)], .172, 'flute', .17)
    s.melody(41.06, .5625, [(64, 2), (67, 1), (72, 3), (71, 1), (69, 1), (67, 3),
                             (None, 1), (66, 2), (62, 1), (64, 5)], .145, 'silk', -.18)
    s.write('ferry-letter')


def letter():
    # Pauses between strokes. No pulse under the first line of the letter.
    s = Chamber(60, 323)
    for t, key, gain, bend in [(.31, 52, .38, -.26), (1.91, 59, .25, .9), (3.52, 62, .212, -.52),
                               (6.28, 55, .29, 0), (7.21, 59, .22, .27), (9.42, 52, .263, -.34)]:
        s.qin(t, key, gain, -.19, bend)
    s.line(4.72, 40, 5.59, .062, .21, 'silk', 1.3)
    s.melody(10.73, .894, zip(LU, [2, 2, 1, 4]), .119, 'silk', .26, -.45)
    for i, bass in enumerate([40, 36, 43, 38, 45, 40, 36, 38, 40]):
        t = 11.25+i*5.25
        s.qin(t, bass+12, .239, -.38, -.16)
        s.qin(t+1.87, bass+19, .156, .16, harmonic=i%2 == 0)
        if i in (2, 3, 5, 6):
            s.line(t, bass, 5.33, .079, .12, 'silk', .84)
            s.qin(t+3.83, bass+24, .14, -.12)
    s.melody(21.93, .75, [(59, 2), (62, 1), (67, 3), (66, 2), (64, 1), (62, 3)], .115, 'flute', .23)
    s.melody(33.27, .75, [(57, 1), (59, 2), (64, 2), (67, 3), (71, 2), (67, 3)], .104, 'silk', -.06)
    s.melody(44.19, .94, zip([n-12 for n in LU], [1, 2, 2, 3]), .25, 'qin', -.15)
    s.qin(55.12, 64, .14, .24, harmonic=True)
    s.write('crooked-stroke', room=.43)


def winter():
    # A second voice picks up his unfinished line in a warm three-beat metre.
    s = Chamber(48, 324)
    for i, root in enumerate([43, 38, 40, 36, 43, 45, 38, 43, 40, 47, 36, 43, 45, 38, 43, 43]):
        at = 3*i
        s.line(at+.03, root+7, 3.24, .065, -.23, 'silk', .5)
        if i not in (3, 7, 11, 15):
            s.line(at+.04, root, 3.27, .078, .27, 'silk', .54)
        s.qin(at+.9, root+24, .142, .35, harmonic=True)
        s.qin(at+1.9, root+19, .163, -.32)
    s.melody(.25, .5, [(55, 3), (59, 1), (62, 2), (57, 1), (62, 2), (66, 3)], .138, 'horn', -.13)
    s.melody(6.31, .5, zip(LU, [2, 3, 1, 3]), .15, 'flute', .22)
    s.melody(11.48, .5, [(60, 1), (62, 2), (67, 3), (69, 1), (71, 2), (69, 2),
                          (67, 1), (66, 3), (62, 3), (59, 5)], .137, 'silk', .09)
    s.melody(23.91, .5, [(52, 3), (55, 2), (59, 1), (62, 3), (59, 2), (55, 1), (60, 4)], .124, 'horn', -.21)
    s.melody(31.25, .5, [(64, 2), (67, 1), (71, 2), (74, 1), (71, 2), (67, 2),
                          (64, 4), (66, 1), (69, 2), (62, 2), (67, 5)], .164, 'flute', .27)
    s.melody(41.83, .5, [(55, 2), (59, 1), (62, 1), (67, 4)], .239, 'qin', -.21)
    s.write('winter-tea', room=.46)


def departure():
    # Oars in 3+3+2. Leave the answer open until the player chooses to board.
    s = Chamber(51.2, 325)
    for j, root in enumerate([40, 40, 38, 45, 40, 43, 38, 40, 36, 43, 45, 47, 40, 38, 45, 40]):
        t = 3.2*j
        if j not in (7, 8, 15):
            s.drum(t+.08, 64, .48, -.16)
            s.drum(t+1.28, 97, .26, .25, True)
            s.drum(t+2.48, 79, .32, .19)
        if j not in (7, 15):
            s.line(t+.12, root, 3.05, .097, .26, 'silk', .37)
        for i, note in enumerate([root+12, root+19, root+24]):
            s.pluck(t+.13+1.2*i, note, (.39, .27, .32)[i], -.25, 1.54)
    s.melody(.49, .4, [(52, 3), (59, 2), (57, 1), (55, 4), (52, 2), (50, 4)], .149, 'horn', -.12)
    s.melody(7.07, .4, zip(LU, [3, 2, 2, 4]), .17, 'silk', .08)
    s.melody(13.21, .4, [(59, 2), (64, 1), (67, 3), (71, 3), (74, 3), (71, 1),
                          (67, 2), (69, 3), (66, 3), (62, 2), (64, 4)], .148, 'flute', .32)
    s.melody(25.96, .8, [(52, 2), (55, 1), (60, 2), (59, 2), (55, 1), (57, 3), (59, 4)], .133, 'silk', -.1)
    s.melody(38.65, .4, [(64, 3), (67, 2), (71, 3), (69, 2), (66, 1), (62, 3), (64, 4)], .163, 'horn')
    s.melody(46.08, .38, zip(LU, [1, 1, 2, 4]), .213, 'qin', .24)
    s.write('green-stone', room=.72)


if __name__ == '__main__':
    for score in (ferry, letter, winter, departure):
        score()
