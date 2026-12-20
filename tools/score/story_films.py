"""Short through-composed memory scenes. Timings follow the film clock."""
from chamber import Chamber, LU, SU
from grand import THEME, phrase
from grand_films import voices


def vow():
    s = Chamber(25, 709)
    # River lights. A high note on the far bank, answered by silk in the foreground.
    s.qin(.17, 79, .21, .42, harmonic=True)
    s.qin(.76, 81, .149, -.38, harmonic=True)
    s.melody(.51, .55, zip(SU, [2, 1, 2, 2, 1, 3]), .195, 'silk', -.23)
    s.line(1.72, 43, 4.22, .112, .32, 'silk', .83)
    # Leave room for the footsteps at 3.15 and 3.82, and the paper at 6.24.
    s.qin(4.42, 59, .25, .32)
    s.qin(5.54, 62, .19, -.11)
    s.melody(6.61, .43, [(71, 1), (69, 1), (66, 2), (64, 2)], .157, 'flute', .29)
    s.swell(7.11, 2.23, 45, .101, True, -.21)
    # The exchange at 9.4 joins two different rhythms into a duet.
    for i, key in enumerate([50, 57, 62, 66, 69, 74]):
        s.pluck(9.46+i*.102, key, .35-i*.019, -.43+i*.164)
    voices(s, 9.51, 4.03, [38, 50, 57], .094, attack=.48)
    s.line(9.64, 78, 2.06, .171, -.22, 'silk', .39)
    s.line(10.47, 74, 1.61, .126, .19, 'flute', .19)
    s.melody(12.16, .52, [(71, 1), (74, 2), (79, 3), (78, 2), (76, 3), (74, 3)], .194, 'silk', -.25)
    s.melody(13.19, .52, [(59, 1), (62, 2), (66, 1), (67, 2), (71, 3), (69, 2)], .151, 'flute', .28)
    for i, notes in enumerate([(43, 50, 59), (40, 47, 59), (45, 52, 62), (43, 50, 59)]):
        t = 13.34+i*2.7
        voices(s, t, 2.88, notes, .093, attack=.53)
        s.qin(t+.19, notes[1]+12, .207, .42*(-1)**i)
    s.melody(19.61, .405, zip(SU, [1, 1, 2, 1, 2, 4]), .168, 'silk', -.12)
    s.line(21.88, 67, 2.19, .135, .21, 'flute', .39)
    s.qin(23.23, 79, .139, .18, harmonic=True)
    s.write('cinema-vow-su', room=.66)


def farewell():
    s = Chamber(9, 207)
    # Su's call is heard in reverse. One string remains after the second step.
    s.melody(.18, .45, zip(reversed(SU), [2, 1, 3, 1, 2, 2]), .19, 'flute', -.29, -.43)
    s.line(.26, 40, 4.46, .096, .18, 'silk', .91)
    s.qin(1.27, 59, .232, .35)
    s.qin(2.96, 55, .203, .18)
    voices(s, 4.04, 2.32, [45, 52], .105, attack=.53)
    s.line(5.42, 62, 1.47, .12, -.52, 'flute', .37)
    s.qin(6.71, 50, .311, .08, -.38)
    s.qin(7.39, 69, .107, -.47, harmonic=True)
    s.write('cinema-farewell-su', room=.79)


def homecoming():
    s = Chamber(9, 322)
    # The letter in a lower register, then the title tune through the pear blossom.
    s.melody(.68, .52, zip([n-12 for n in LU], [2, 1, 1, 3]), .331, 'qin', -.23)
    s.line(1.54, 40, 3.3, .096, .22, 'silk', .91)
    s.line(3.39, 59, 1.83, .083, .37, 'silk', .58)
    voices(s, 4.47, 3.74, [38, 50, 57], .085, attack=.88)
    phrase(s, 4.51, .227, THEME[:17], 'flute', .177)
    s.qin(5.83, 78, .132, .39, harmonic=True)
    s.qin(7.79, 62, .206, -.15)
    s.write('cinema-return', room=.73)


if __name__ == '__main__':
    vow()
    farewell()
    homecoming()
