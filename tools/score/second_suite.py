"""Second suite, original scores for the mountain court, elixir, ocean and storm."""
from concurrent.futures import ProcessPoolExecutor
import sys

from grand import VOICES, Hall, chord, phrase
from grand_films import strike, voices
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
        s.swell(t, bar*.91, low, .028, True, pan)
        s.swell(t+bar*.89, bar*1.1, 50, .027, False, -pan)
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


def elixir_film(s):
    # Bright struck metal rotates in three around a steady C. The octave folds
    # inward as the pill forms; the six rising notes are released at 11.1 s.
    for j, keys in enumerate([(76, 79, 84), (83, 79, 74), (76, 81, 88), (86, 81, 79)]):
        start = .12+1.8*j
        for i, key in enumerate(keys):
            strike(s, start+i*.56, key, (.273, .154, .193)[i], 'chime', (.43, -.48, .06)[i])
        if j:
            s.line(start, [0, 50, 45, 43][j], 1.84, .13, -.22, 'silk', .43)
            for k, key in enumerate((60, 67, 72, 76, 72, 67)):
                s.pluck(start+.05+k*.3, key, .25, .3*(-1)**k, 2.25)
    for j, keys in enumerate([(55, 60, 64, 67, 72, 76), (57, 62, 65, 69, 74, 77),
                              (59, 62, 67, 71, 74, 79)]):
        for i, key in enumerate(keys):
            s.pluck(7.56+j*1.12+i*.176, key, .27+j*.074, -.46+i*.18, 2.3)
    s.swell(7.73, 3.18, 43, .173, True, .28)
    s.drum(11.18, 65, .7)
    strike(s, 11.29, 72, .39, 'chime', .33)
    for j, notes in enumerate(([36, 48, 55, 64], [45, 52, 60, 67], [41, 48, 57, 65])):
        voices(s, 11.13+1.76*j, 1.88, notes, .15, attack=.13)
    phrase(s, 11.24, .32, '3-56 8--7 6-53 2---', 'horn', .258, -2)
    phrase(s, 11.76, .32, '8-76 5--3 5-67 8---', 'silk', .196, -2)
    voices(s, 16.46, 2.91, [36, 48, 55, 64, 72], .131, 'ah', .29)
    strike(s, 16.57, 84, .272, 'chime', -.24)
    strike(s, 17.47, 79, .157, 'chime', .36)
    strike(s, 18.21, 72, .124, 'chime')


def ocean_film(s):
    # Short, alternating bow strokes in 6/8 accelerate into the cloud wall.
    for j, keys in enumerate([(57, 64, 69, 64, 72, 69), (55, 62, 67, 71, 74, 71),
                              (53, 60, 65, 69, 72, 76), (55, 62, 67, 71, 74, 79),
                              (57, 64, 69, 72, 76, 81), (59, 66, 71, 74, 78, 83)]):
        start, end = (.07, 1.18, 2.25, 3.29, 4.24, 5.11, 5.92)[j:j+2]
        step = (end-start)/6
        for i, key in enumerate(keys):
            s.line(start+i*step, key, step*.93, .215 if i%3 == 0 else .157,
                   -.42 if i%2 else .39, 'silk', .023)
        s.drum(start, 85 if j%2 else 68, .47, .21)
        s.line(start+.02, keys[0]-12, step*4.9, .153, -.18, 'horn', .067)
    phrase(s, 1.26, .184, '5-61 2-35 6-85 9---', 'flute', .167, 10)
    s.line(4.31, 83, 1.45, .181, .13, 'flute', .09, -.77)
    # Suspend the pulse inside the clouds. The horizon opens on the 9 s reveal.
    voices(s, 6.1, 2.62, [54, 61, 68], .105, 'ah', .67)
    s.swell(6.44, 2.45, 49, .118, True, .32)
    voices(s, 9.04, 3.07, [42, 54, 61, 70], .157, attack=.17)
    voices(s, 11.98, 2.63, [35, 47, 54, 63], .138, 'ah', .28)
    phrase(s, 9.1, .336, '5--- 6-75 3--2 1---', 'horn', .259, 4)
    s.line(9.18, 85, 2.67, .137, -.42, 'silk', .55)
    for i, n in enumerate([59, 66, 71, 75, 78]):
        s.pluck(12.19+i*.314, n, .36-i*.026, -.53+i*.25)


def film(kind):
    if kind == 'elixir':
        s = Hall(20, 111)
        elixir_film(s)
    else:
        s = Hall(15, 613)
        ocean_film(s)
    s.master('cinema-grand-'+kind, False, OUT)


if __name__ == '__main__':
    for cut in ('elixir', 'ocean'):
        film(cut)
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(score, sys.argv[1:] or PIECES))
