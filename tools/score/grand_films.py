"""Through-composed arrangements locked to the film clock, independent of game time."""
from concurrent.futures import ProcessPoolExecutor

from grand import Hall, THEME, FLIGHT, REALM, RUINS, GATE, VOICES, chord, phrase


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
    s.mist(at-2.35, 2.25, .065*power, True, 320, 6300)
    for i, n in enumerate(VOICES[key] + (69, 74)):
        s.pluck(at-1.8+i*.27, n, (.23+.12*i)*power, -.5+i*.19, 2.1)
    s.cloud(at+.14, power)


def opening(s):
    s.pluck(.15, 50, .5)
    phrase(s, 1.21, .51, THEME[:17], 'flute', .174)
    chord(s, .41, 'D', 5.85, .054)
    chord(s, 6.38, 'G', 3.2, .077)
    chord(s, 9.58, 'S', 3.5, .115)
    build(s, 13.3, power=.77)
    passage(s, 13.3, 22.7, 'DGSD', THEME[36:], 'silk', .178, True)
    s.pluck(22.91, 62, .48)


def realm(kind, s):
    # Keep the last half beat before each breakthrough clear for the impact cue.
    lift = dict(foundation=10.7, golden=11.1, nascent=9)[kind]
    power = dict(foundation=.75, golden=.9, nascent=1.07)[kind]
    intro = dict(foundation='flute', golden='silk', nascent='horn')[kind]
    passage(s, .23, lift-.52, 'BGS', 'b---1--- 2--31--- a-------', intro, .108)
    build(s, lift, power=power)
    s.bell(lift+.18, 50, .43*power)
    if kind == 'nascent':
        passage(s, lift, 16, 'DG', REALM[:17], 'horn', .194, True)
        s.cloud(16.13, .68)
        passage(s, 16, 23.9, 'GSD', '7---8-7- 6-535--2 1-------', 'silk', .18, True)
        phrase(s, 16.06, 7.9/24, '7---8-7- 6-535--2 1-------', 'flute', .156, 12)
    elif kind == 'golden':
        passage(s, lift, 19, 'DGSD', REALM[36:], 'horn', .185, True)
    else:
        passage(s, lift, 17, 'DGD', '1---a-1- 2-3-5--- 3-------', 'silk', .16)


def well(s):
    s.bell(.16, 47, .34)
    chord(s, .08, 'B', 4.67, .09)
    phrase(s, .95, .41, RUINS[:8], 'flute', .15)
    build(s, 5.1, 'B', .54)
    passage(s, 5.1, 8.6, 'H', '1-----2-', 'ah', .12)
    chord(s, 8.6, 'B', 2.23, .15, True)
    s.pluck(8.78, 78, .75)
    s.pluck(9.27, 71, .54)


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


def gate(s, ascend=False):
    if not ascend:
        phrase(s, .56, .51, THEME[:17], 'flute', .162)
        s.pluck(.06, 50, .61)
        s.pluck(4.42, 59, .43)
        chord(s, .31, 'D', 4, .046)
        chord(s, 4.36, 'G', 4.53, .063)
        passage(s, 9, 14.42, 'BS', '3---6--- 5-------', 'horn', .115)
        build(s, 14.5)
        passage(s, 14.5, 19.46, 'GD', '6-7-8--- 7-------', 'silk', .214, True)
        s.bell(14.69, 50, .42)
        return
    passage(s, .12, 9.67, 'BHGA', GATE[:35], 'horn', .155, True)
    phrase(s, 10.15, .415, THEME[:17], 'flute', .164)
    s.pluck(10.24, 50, .52)
    chord(s, 10.21, 'D', 4.92, .061)
    chord(s, 15.16, 'G', 2.88, .11)
    chord(s, 18.04, 'S', 2.27, .147, True)
    build(s, 20.5, power=1.08)
    chord(s, 20.5, 'D', 3.95, .226, True)
    phrase(s, 20.56, .395, '7--8x---', 'silk', .32)
    phrase(s, 20.61, .395, '1--25---', 'horn', .27)
    phrase(s, 24.23, .407, '3-2-1---', 'flute', .198)
    # Only the hall tail remains under the water drop at 28 s.


CUTS = dict(opening=25, foundation=18, golden=20, nascent=25, wall=15, well=12,
            gate=20, ascend=30, first=9)


def render(kind):
    s = Hall(CUTS[kind], seed=107+CUTS[kind])
    if kind in ('foundation', 'golden', 'nascent'):
        realm(kind, s)
    elif kind in ('wall', 'first'):
        flight(s, first=kind == 'first')
    elif kind in ('gate', 'ascend'):
        gate(s, ascend=kind == 'ascend')
    else:
        {'opening': opening, 'well': well}[kind](s)
    s.master('grand-first-flight' if kind == 'first' else 'cinema-grand-'+kind)


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(render, CUTS))
