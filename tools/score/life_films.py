"""Through-composed cues for the stream, the way home and the manuscript."""
from chamber import Chamber
from grand_films import voices


def pool():
    s = Chamber(7.2, 1848)
    # Spring. The boy's four harmonics stop before his finger touches at 1.52.
    for t, key, level in [(.11, 71, .29), (.44, 74, .21), (.61, 76, .26), (1, 74, .2)]:
        s.qin(t, key, level, -.28, harmonic=True)
    s.line(.16, 52, 1.42, .099, .29, 'silk', .32)
    # The last ripple spreads across the strings into the cut at 3.04.
    for i, key in enumerate([43, 50, 59, 62, 67, 71, 74]):
        s.pluck(2.02 + i*.142, key, .27-i*.016, .46-i*.14, 1.31)
    s.swell(1.87, 1.2, 43, .085, True, -.24)
    # Autumn. The flute enlarges the same turn, resolving as the title appears.
    voices(s, 3.03, 1.96, [43, 50, 59], .089, attack=.25)
    s.melody(3.04, .235, [(71, 2), (74, 1), (76, 2), (74, 2), (69, 1),
                          (66, 2), (64, 1), (62, 4)], .194, 'flute', .18)
    s.line(3.58, 67, 1.42, .112, -.25, 'silk', .37)
    voices(s, 4.91, 1.72, [38, 50, 57], .096, attack=.24)
    s.qin(4.98, 66, .185, -.38)
    s.qin(5.68, 74, .137, -.18, harmonic=True)
    s.write('cinema-coming-of-age', room=.58)


def stay():
    s = Chamber(25, 341)
    # A low horn turns away from the gate. Leave the seal and the stone exposed.
    s.line(.06, 35, 5.11, .127, .18, 'silk', 1.12)
    s.melody(.71, .55, [(62, 3), (57, 1), (59, 2), (54, 2)], .219, 'horn', -.19)
    s.line(2.71, 47, 2.51, .111, .4, 'silk', .73)
    # The high bank answers above the water, changing the last interval.
    s.qin(6.09, 43, .346, -.32)
    s.qin(6.87, 50, .225, -.3)
    s.melody(6.22, .39, [(74, 3), (69, 1), (71, 2), (67, 2), (64, 1),
                         (66, 1), (69, 3)], .17, 'flute', .28, -.34)
    s.line(7.34, 59, 1.94, .099, -.32, 'silk', .51)
    s.qin(8.42, 55, .193, -.27, .17)
    s.line(9.29, 45, 2.28, .145, .11, 'silk', .38)
    s.swell(9.71, 1.85, 45, .11, True, -.27)
    # Lamps on the path at 11.5. Widen the opening call into two moving lines.
    for i, chord in enumerate([(31, 50, 59), (33, 52, 57), (38, 50, 57)]):
        t = 11.5 + 1.44*i
        voices(s, t, 1.66, chord, .115, attack=.32)
        s.pluck(t+.12, chord[1], .312, -.39, .91)
    s.melody(11.56, .36, [(74, 3), (71, 1), (69, 2), (76, 2),
                          (78, 2), (76, 1), (74, 2)], .211, 'silk', -.21)
    s.melody(11.59, .36, [(59, 2), (62, 2), (64, 3), (61, 1),
                          (62, 4)], .148, 'horn', .27)
    # Only sustained tones behind the three audible steps (16, 17.1, 18.3).
    s.line(15.56, 50, 3.65, .102, -.07, 'silk', .78)
    s.line(16.38, 69, 2.11, .084, .32, 'flute', .51)
    # His walk continues at roughly 1.13 seconds a stride as the camera recedes.
    s.melody(18.69, .563, [(62, 2), (57, 1), (59, 1), (55, 2),
                           (57, 1), (62, 2)], .279, 'qin', -.24, -.17)
    s.line(19.62, 43, 2.67, .112, .23, 'silk', .72)
    s.melody(19.81, .563, [(67, 1), (71, 2), (69, 2), (66, 1),
                           (62, 2)], .137, 'flute', .31)
    voices(s, 22.03, 2.18, [38, 57], .087, attack=.51)
    s.write('cinema-stay', room=.77)


def teach():
    s = Chamber(27, 865)
    # Voices overhead close to an open fifth. The desk is much nearer.
    s.melody(.13, .426, [(64, 3), (67, 1), (71, 3), (69, 1), (64, 4)],
             .177, 'ah', -.27, 0)
    s.line(.62, 52, 4.51, .119, .28, 'ah', .89)
    s.line(2.98, 59, 2.32, .116, .05, 'ah', .73)
    # After the gate shuts at 5.5, the same arch in stopped silk on the left.
    arch = [(52, 3), (55, 1), (59, 3), (57, 1), (52, 4)]
    s.melody(6.32, .318, arch, .33, 'qin', -.39, .17)
    s.line(7.44, 47, 2.86, .092, .24, 'silk', .58)
    # Let the brush land. Trace the vermilion line (11.9 to 15.3) in little pairs.
    s.line(10.96, 43, 2.85, .111, -.21, 'silk', .74)
    s.line(11.31, 62, 2.37, .116, .22, 'flute', .46)
    for i, key in enumerate([71, 74, 69, 71, 66, 69, 64, 66, 62]):
        t = 11.9 + (i//2)*.85 + (i%2)*.228
        s.pluck(t, key, .291 if i%2 == 0 else .177, -.37, 1.26)
    voices(s, 13.63, 1.74, [45, 57], .082, attack=.31)
    voices(s, 15.23, 1.51, [38, 57, 66], .088, attack=.25)
    # The book moves from left to right. The new hand takes the same figure
    # a fifth above the giver, then carries on alone after the page at 22.5.
    s.melody(17.43, .34, arch, .182, 'silk', -.34)
    s.melody(18.45, .34, [(59, 3), (62, 1), (66, 3), (64, 1), (71, 3)],
             .174, 'flute', .38)
    voices(s, 18.52, 1.76, [43, 50], .093, attack=.56)
    voices(s, 20.18, 2.14, [40, 47, 55], .11, attack=.44)
    s.line(20.87, 67, 1.36, .117, -.16, 'ah', .41)
    s.melody(22.95, .32, [(71, 2), (69, 1), (67, 2), (64, 4)],
             .238, 'qin', .39, 0)
    s.qin(25.29, 76, .121, .41, harmonic=True)
    s.write('cinema-teach', room=.51)


if __name__ == '__main__':
    pool()
    stay()
    teach()
