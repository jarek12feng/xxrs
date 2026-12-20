"""Second suite, original scores for the mountain court, elixir, ocean and storm."""
from concurrent.futures import ProcessPoolExecutor
import sys

from grand import VOICES, Hall, chord, phrase
from grand_films import build, passage
from orchestra import MASTERS

OUT = MASTERS.with_name("grand-v2")

# Notation is shared with grand.py. Six pulses per bar for the flute call and
# the rocking ocean theme, eight for the processional, elixir and storm.
MOUNTAIN = "1-235- 6--53- 2-1-b- a----. b-12-- 35-21- 2---a- 1-----"
RIDGE = "5--6-7 8--76- 7-65-- 3---2- 6-71-- 2-35-3 2--12- 5-----"
RIVER = "a--b1- 2--31- 6---5- 3----. 2-3-5- 6--57- 8-6-5- 2-----"
ASSEMBLY = "5---1-35 6---7--- 8-7-6-5- 3-----.. 6---35-- 7---6-5- 2--35-6- 5-------"
BANNERS = "1---2-3- 5--6-7-- 6-5-3-2- 1---.ab- 2---5--- 3--5-6-- 7-65-32- 1-------"
ELIXIR = "3-5-7--- 8--76-5- 3---2-1- 2---.ab- 1-25-6-- 7--8-9-- 8-75--32 1-------"
LIGHT = "b-13-5-- 6---5-3- 2-35--32 1---.a-- 3--2-1-- b-12-3-- 5---6-7- 8-------"
OCEAN = "a----1 2---3- 5---6- 7--65- 2----3 6---5- 3-21-- 2-----"
SAILS = "5--7-- 8--76- 7--5-- 3----- 2-3-5- 6---7- 8--65- 5-----"
TIDE = "1--25- 3--21- b----1 2---.. 6--5-- 3---21 b---a- 1-----"
THUNDER = "b---b-a- l---.a-- b-13---2 b------- 3-2-b--- 1---a-l- b--13-2- b---...."
RIFT = "3---6--- 5--3-2-- 1-2-3-6- 5---3--- b-13-56- 7--6-53- 2---3-2- b-------"
STORM = "b-1-3--- 2-b----- 6--53--2 b---.a-l b-12-35- 6--7-6-- 3-2-b-l- b-------"

# Each entry specifies a tempo in beats per minute (dotted quarters in 6/8),
# pulse count per bar, and eight-bar lines with distinct scoring and dynamics.
PIECES = {
    "mountains": (66, 6, [
        ("DGBAHGSD", MOUNTAIN, "flute", 1),
        ("BGDFEGSA", RIVER, "pluck", 2),
        ("DGBAEGSA", RIDGE, "silk", 3),
        ("BGDABGSD", MOUNTAIN, "flute", 2),
        ("EGDBHGSA", RIVER, "silk", 2),
        ("DGBAEGSA", RIDGE, "flute", 4),
        ("DGBABGSD", MOUNTAIN, "silk", 3),
        ("BGDABGSD", TIDE, "flute", 1),
    ]),
    "assembly": (78, 8, [
        ("DGSBHGSA", ASSEMBLY, "horn", 3),
        ("DGBAEGSD", BANNERS, "silk", 2),
        ("BGDFEGSA", LIGHT, "flute", 1),
        ("DGSBHGSA", ASSEMBLY, "silk", 4),
        ("DGBAEGSD", BANNERS, "horn", 2),
    ]),
    "golden": (84, 8, [
        ("DGBADGSD", ELIXIR, "silk", 3),
        ("BGADBGSA", LIGHT, "flute", 1),
        ("BGDABGSA", BANNERS, "horn", 2),
        ("DGBADGSD", ELIXIR, "horn", 4),
        ("BGADBGSA", LIGHT, "silk", 2),
    ]),
    "ocean": (56, 6, [
        ("SDGDEGSA", OCEAN, "horn", 2),
        ("DABFEGSA", SAILS, "flute", 2),
        ("DGBABGSD", TIDE, "silk", 1),
        ("SDGDEGSA", OCEAN, "ah", 3),
        ("DABFEGSA", SAILS, "silk", 4),
        ("DGBABGSD", TIDE, "flute", 2),
        ("SDGDHGSA", OCEAN, "silk", 1),
    ]),
    "thunder": (112, 8, [
        ("BFGBGAFB", THUNDER, "horn", 3),
        ("BDGABGFB", RIFT, "silk", 2),
        ("BEGBEHFB", STORM, "ah", 3),
        ("BFGBGAFB", THUNDER, "silk", 1),
        ("BDGABGFB", RIFT, "horn", 3),
        ("BEGBEHFB", STORM, "silk", 4),
        ("BFGBGAFB", THUNDER, "ah", 2),
    ]),
}


def zither(s, at, bar, notes, weight):
    for j, note in enumerate(notes):
        if note:
            s.pluck(at+bar*j/len(notes)+s.rng.uniform(.008, .025), note,
                    weight*(1 if j%3 == 0 else .7), -.41 if j%2 else .36, 1.65)


def mountains(s, t, bar, j, notes, force):
    _, low, mid, top = notes
    zither(s, t, bar, [low, None, mid, top, mid if force > 1 else None, None], .54)
    if j in (2, 6):
        s.bell(t+.11, mid+12, .145)
    if force >= 3:
        s.drum(t, 63, .46, .11)
        if j%2:
            s.drum(t+bar*2/3, 106, .3, -.37, True)
        if j in (1, 5):
            phrase(s, t+.08, bar/6, '1-25--', 'flute', .112, 12)


def assembly(s, t, bar, j, notes, force):
    bass, low, mid, top = notes
    if j in (0, 4):
        s.bell(t, low, .55)
        s.bell(t+.135, mid, .26)
    if j%2 == 0:
        s.line(t+.04, bass+12, bar*.84, .161, .38, 'horn', .106)
    if force == 1:
        zither(s, t, bar, [low, mid, None, top], .49)
        return
    # Slow antiphonal drums on either side of the court.
    for pulse, hz, gain, pan in [(0, 51, .82, -.32), (3, 90, .35, .34), (4, 66, .53, .31)]:
        s.drum(t+bar*pulse/8, hz, gain, pan)
    if j in (3, 7):
        for k in range(5):
            s.drum(t+bar*(.69+.056*k), 92-k*6, .2+.085*k, .24-.14*k)
    if force >= 3:
        s.line(t+bar*.52, top, bar*.38, .156, -.36, 'horn', .084)
        s.pluck(t+bar*.75, mid+12, .55)


def golden(s, t, bar, j, notes, force):
    _, low, mid, top = notes
    # A circle of hammered-string triplets winds up to each golden downbeat.
    if force == 1:
        zither(s, t, bar, [low, mid, top, None, mid+12, None], .51)
        return
    zither(s, t, bar, [low, mid, top, low+12, top, mid, low, mid, top, mid+12, top, mid], .5)
    if j in (0, 4):
        s.bell(t, low, .48)
        s.cloud(t, .81)
    elif force >= 3:
        s.drum(t, 58, .64)
        s.drum(t+bar*2/3, 84, .36, .26)
    if j%2:
        s.line(t+bar*.25, mid+12, bar*.76, .083, .39, 'flute', .32)


def ocean(s, t, bar, j, notes, force):
    bass, low, mid, top = notes
    if not j%2:
        # Roll an overlapping swell from one side to the other over two bars.
        pan = .54 if j%4 else -.54
        s.mist(t, bar*.91, .028, True, 145, 3000, pan)
        s.mist(t+bar*.89, bar*1.1, .027, False, 185, 4400, -pan)
    zither(s, t, bar, [low, mid, top, mid+12, top, mid], .32 if force < 3 else .48)
    s.line(t+bar*.32, bass, bar*.86, .136, .13, 'horn', .57)
    if force >= 3:
        s.drum(t, 51, .63)
        s.drum(t+bar*.5, 72, .36, .36)
        if j in (3, 7):
            s.bell(t+.16, mid, .26)


def thunder(s, t, bar, j, notes, force):
    bass, low, mid, top = notes
    if j in (0, 4):
        s.cloud(t, 1.21)
        s.mist(t, 3.62, .19, False, 39, 134, -.12)
    if force == 1:
        if j%2 == 0:
            s.drum(t+bar*.56, 53, .56)
        return
    # Drum figures in 3+3+2 against the four beats. Leave a breath every eighth bar.
    for p in ([0, 3, 6] if j%2 == 0 else [0, 2, 3, 5, 6, 7]):
        if j == 7 and p >= 5:
            continue
        at = t+bar*p/8
        s.drum(at, 59 if p in (0, 6) else 96, .67 if p in (0, 3, 6) else .26, .22 if p%2 else -.26)
        s.line(at, low if p%2 else bass, bar*.149, .23, -.24, 'silk', .035)
    if j in (2, 6):
        s.bell(t+.03, mid-12, .27)
    if force == 4:
        zither(s, t, bar, [mid, low, mid, top, mid, low, mid, top], .36)


ACCOMPANIMENT = dict(mountains=mountains, assembly=assembly, golden=golden, ocean=ocean, thunder=thunder)


def score(name):
    bpm, pulses, blocks = PIECES[name]
    bar = (2 if pulses == 6 else 4)*60/bpm
    s = Hall(len(blocks)*8*bar, bpm+503)
    for section, (bass, line, solo, force) in enumerate(blocks):
        assert len(bass) == 8 and all(len(x) == pulses for x in line.split()) and len(line.split()) == 8
        power = [.0, .101, .136, .164, .198][force]
        t = section*bar*8
        octave = -12 if name == 'thunder' and solo == 'horn' else 0
        phrase(s, t+.047, bar/pulses, line, solo, power*(4.7 if solo == 'pluck' else 1.78), octave)
        if force == 4:
            phrase(s, t+.073, bar/pulses, line, 'horn' if solo != 'horn' else 'silk', .165, -12)
        for j, key in enumerate(bass):
            at = t+bar*j
            choir = force == 4 or (force == 3 and name in ('assembly', 'thunder') and j >= 4)
            chord(s, at, key, bar, power, choir)
            ACCOMPANIMENT[name](s, at, bar, j, VOICES[key], force)
    s.master('grand-'+name, True, OUT)


def film(kind):
    if kind == 'elixir':
        s = Hall(20, 111)
        s.bell(.05, 47, .266)
        passage(s, .21, 7.5, 'BG', 'b---1--- 2---3---', 'flute', .095)
        for j, key in enumerate('BG'):
            golden(s, .23+j*3.63, 3.63, j+1, VOICES[key], 1)
        chord(s, 7.5, 'S', 3.16, .14)
        build(s, 11.1, 'D', .86)
        passage(s, 11.1, 19.2, 'DGSD', ELIXIR[36:], 'horn', .185, True)
        s.bell(11.27, 50, .49)
        s.bell(16.43, 69, .234)
        phrase(s, 11.23, 8.1/32, ELIXIR[36:], 'silk', .129, 12)
    else:
        s = Hall(15, 613)
        passage(s, .08, 5.92, 'SD', OCEAN[:13], 'silk', .127)
        build(s, 6, power=.63)
        chord(s, 6.03, 'G', 2.87, .118)
        s.mist(6.02, 2.92, .051, True, 240, 5100, -.38)
        s.cloud(9.04, .84)
        s.mist(9, 4.64, .055, False, 125, 3400, .4)
        passage(s, 9, 14.44, 'GD', '5---6- 7--65-', 'horn', .169, True)
        phrase(s, 9.08, 5.44/12, '5---6- 7--65-', 'flute', .158, 12)
    s.master('cinema-grand-'+kind, False, OUT)


if __name__ == '__main__':
    for cut in ('elixir', 'ocean'):
        film(cut)
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(score, sys.argv[1:] or PIECES))
