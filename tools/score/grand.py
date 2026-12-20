"""Original grand suite. Run from repo root: py -3.10 tools/score/grand.py
Requires numpy and scipy. Use a single cue argument to render just that master.
"""
import sys
from concurrent.futures import ProcessPoolExecutor

from orchestra import Hall

# D gong / B yu. Four open parts, low to high. Lower strings avoid close thirds.
VOICES = {
    'D': (38, 50, 57, 66), 'G': (31, 50, 59, 67), 'A': (33, 52, 57, 64),
    'B': (35, 47, 54, 62), 'E': (40, 52, 59, 67), 'F': (30, 49, 57, 66),
    'S': (33, 50, 57, 64), 'C': (36, 48, 55, 64), 'H': (31, 50, 57, 62),
}
# Eight pulse slots per bar: - ties, . rests. The opening D E A / F# E D cell
# returns over a different bass at the gate and, unaccompanied, after ascension.
PITCH = dict(zip("lab123456789xy", [54, 57, 59, 62, 64, 66, 67, 69, 71, 74, 76, 78, 81, 83]))
THEME = "1--25--- 3-2-1--- b-1-2-3- 2---.ab- 1-2-53-- 612-1--b a---b-2- 1-----.."
FLIGHT = "5-673-2- 1-235--6 7-6-5-32 5---.123 6-7-8-65 7-653-12 3--25-6- 5-----23"
REALM = "1---a-1- 2-3-5--- 6--57-6- 5---32-- 1-25-6-- 7---8-7- 6-535--2 1-----.."
RUINS = "b---.a-- 1-----2- 3--21--- b-----.. .-a-b-1- 2---.5-- 3--21-a- b-----.."
GATE = "1-25---- 6-7-8--- 7--65-3- 5---.2-- 3-56-7-- 9---8-7- 6-75--23 5-----.."
# (bass progression, melody, orchestration intensity, solo instrument)
SCORES = {
    'theme': (72, [
        ('DGBABGSD', THEME, 1, 'flute'),
        ('BGDFEGSA', '3--56-5- 7---6-5- 3-2-1--a 2-----.. 2-3-6-7- 6---53-- 5-3-2-a- 2---.ab-', 2, 'silk'),
        ('DGBAEGSD', '1--25--- 6-757--6 5-3-23-- 2---.5-- 6-7-8-7- 6--53-2- 1-a-b-2- 1-------', 3, 'flute'),
        ('DGBAEGSD', THEME, 4, 'silk'),
        ('BGDAGBAD', '6---5-3- 1------2 3-5-32-- 2---.... b--12--- 3--2b-a- 2-----.. 1---....', 1, 'flute'),
    ]),
    'flight': (112, [
        ('DGBADGSA', FLIGHT, 3, 'flute'),
        ('BGDFEGSA', '6-5-32-- 1-2-6--- 5-635-7- 8---7653 2-3-6--5 7-65-3-- 2-12-53- 5---.235', 2, 'silk'),
        ('DGBAEGSA', '7---856- 7---653- 6-5-3-12 2--35--- 2-36--57 6-5-3-2- 1--25-6- 5-----..', 3, 'flute'),
        ('BGDAHGSA', THEME, 1, 'flute'),
        ('GABFDGSA', '6---71-- 2-355--- 3--56-7- 8-765-32 5-67-85- 6-7-6-3- 5--23-6- 5---.123', 3, 'horn'),
        ('DGBADGSA', FLIGHT, 4, 'flute'),
        ('BGDAEGSD', '6--57-6- 5---31-- 2-3-5--- 2---..ab 1-2-65-- 3--21--- a--b2--- 1-----..', 2, 'silk'),
    ]),
    'realm': (88, [
        ('DGBADGSD', REALM, 3, 'horn'),
        ('BFGAEGSA', 'b---1-2- 3---5-3- 1-2-6--- 5---.23- 2-3-6--5 7-----6- 5-32-1-- 2---.ab-', 2, 'flute'),
        ('BGDFEGSA', '3--56--- 7-6-5-1- 3---5-7- 8-----.. 2--36--- 7-6-5-32 1-2-5--6 5---.ab-', 3, 'silk'),
        ('DGBADGSD', REALM, 4, 'horn'),
        ('HGBAEGSD', THEME, 1, 'flute'),
    ]),
    'ruins': (64, [
        ('BHDGBEFB', RUINS, 1, 'flute'),
        ('BEGADHFB', '3----2-- b-1-2--- 6---.5-- 2-----.. 1-2-5--- 6--51--- 3---2-a- b-------', 2, 'ah'),
        ('BHGADGFB', 'b-1-3--- 6-----5- 7---6-5- 2-----.. 3-5-7--- 6--5-3-- 2---3-2- b-----..', 3, 'silk'),
        ('BHDGBEFB', RUINS, 1, 'horn'),
    ]),
    'gate': (80, [
        ('BHGADGSA', GATE, 3, 'horn'),
        ('DGBABGSD', THEME, 1, 'flute'),
        ('BEGADGSA', '3---6-7- 8--76--- 7-6-5-1- 2---.ab- 1--25--- 6-7-6-5- 3-2-5-6- 5-------', 3, 'ah'),
        ('DHGABGSA', GATE, 4, 'silk'),
        ('DGBABGSD', '7--8x--- 9-8-7--- 6-7-8-9- 8---.56- 7-8-x9-- 6-8-7--6 5---6-8- 7-----..', 2, 'flute'),
    ]),
}


def phrase(s, start, step, notes, section, level, transpose=0):
    notes = notes.replace(' ', '')
    for i, symbol in enumerate(notes):
        if symbol not in PITCH:
            continue
        n = PITCH[symbol] + transpose
        span = 1
        while i+span < len(notes) and notes[i+span] == '-':
            span += 1
        at = start + i*step
        gain = level * (1 if i % 4 == 0 else .88)
        if section == 'pluck':
            s.pluck(at, n, gain, .24)
        else:
            glide = -.75 if span >= 3 and i % 8 == 0 else -.12
            s.line(at, n, span*step+.095, gain, -.09, section, .086, glide)


def chord(s, at, name, dur, strength, choir=False):
    parts = VOICES[name]
    for i, n in enumerate(parts):
        s.line(at, n, dur+.36, strength*(.76, .71, .59, .47)[i],
               (.08, .49, -.37, -.52)[i], 'silk', min(.55, dur*.29))
    if choir:
        for n, pan in [(parts[2], -.22), (parts[3], .34)]:
            s.line(at, n, dur+.28, strength*.56, pan, 'ah', .54)


def full(name):
    bpm, blocks = SCORES[name]
    beat = 60/bpm
    bar = 4*beat
    s = Hall(len(blocks)*8*bar, bpm)
    for k, (harmony, notes, force, lead) in enumerate(blocks):
        start = k*8*bar
        strength = (.0, .087, .128, .164, .20)[force]
        assert len(notes.replace(' ', '')) == 64 and len(harmony) == 8
        phrase(s, start+.04, beat/2, notes, lead, strength*1.76)
        if force == 4:
            phrase(s, start+.085, beat/2, notes, 'horn' if lead != 'horn' else 'silk', .17, -12)
        if name in ('realm', 'ruins', 'gate') or force == 4:
            s.bell(start, 47 if harmony[0] == 'B' else 50, .34)
        for j, key in enumerate(harmony):
            t = start + j*bar
            low, mid, fifth, top = VOICES[key]
            chord(s, t, key, bar, strength, force == 4 or (name in ('ruins','gate') and force == 3))
            if j in (0, 4) and force >= 3:
                s.cloud(t, 1.05 if j == 0 else .68)
            # In the ruins leave alternate bars empty for the bell to decay.
            if name == 'ruins':
                if j%2 == 0:
                    s.pluck(t+.16, mid, .55)
                    s.pluck(t+beat*1.54, fifth+12, .32, .43)
                if j in (3, 7):
                    s.swell(t, bar, mid, .019, True, -.12)
                continue
            if force == 1:
                s.pluck(t+.09, mid, .55)
                s.pluck(t+beat*1.51, fifth, .31, .22)
                if j%2:
                    s.pluck(t+beat*2.78, top, .31)
                continue
            figure = [mid, fifth, top, fifth, mid+12, fifth, top, fifth+12]
            if j%2:
                figure = [mid, top, fifth, mid+12, fifth, top, mid+12, fifth]
            for p, n in enumerate(figure):
                if (name != 'flight' and p in (1, 5)) or (force == 2 and p in (3, 7)):
                    continue
                at = t + beat*p/2 + s.rng.uniform(.004, .028)
                s.pluck(at, n, (.54 if p%4 == 0 else .32), -.43 if p%2 else .28, 1.65)
            if force >= 3:
                for p in ([0, 1.5, 2, 3.5] if name == 'flight' else [0, 2, 2.75]):
                    if p == 0 and j%4 == 0:
                        continue
                    s.drum(t+p*beat, 61 if p%2 == 0 else 92, .57 if p%2 == 0 else .29, .2)
                if j in (3, 7):
                    for r in range(4):
                        s.drum(t+(3+r/4)*beat, 106-r*9, .16+.09*r, -.34)
            if force == 4 or (name == 'flight' and force >= 3):
                for p, n in enumerate([mid, fifth, mid, low+12, fifth]):
                    s.line(t+[0, .75, 1.5, 2, 3][p]*beat, n, beat*.65, .121, .29, 'silk', .035)
    s.master('grand-'+name, True)


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(full, sys.argv[1:] or SCORES))
