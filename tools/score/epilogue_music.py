"""Three human-realm epilogues. Run py -3.10 -B tools/score/epilogue_music.py [cue]."""
import sys

from chamber import Chamber, MASTERS
from grand import PITCH, THEME, VOICES


def part(s, bar, pulse, notes, voice, gain, pan, shift=0):
    """Use the title score's notation, but allow compound metre and tied barlines."""
    bars = notes.split()
    size = len(bars[0])
    assert all(len(b) == size for b in bars), bars
    line = ''.join(bars)
    for i, pitch in enumerate(line):
        if pitch in '.-':
            continue
        n = PITCH[pitch] + shift
        span = 1
        while i+span < len(line) and line[i+span] == '-':
            span += 1
        at = (bar*size+i)*pulse + s.rng.uniform(.044, .077)
        level = gain*(1 if i % size == 0 else .91 if span > 1 else .77)
        if voice == 'qin':
            s.qin(at, n, level, pan, -.18 if span >= 3 else 0)
        elif voice == 'zheng':
            s.pluck(at, n, level, pan, 1.3)
        else:
            s.line(at, n, span*pulse+.11, level, pan, voice,
                   min(.22, .09*span), -.38 if span >= 3 else -.09)


def bankside():
    # 碑旁等水. The student waits another beat before answering the six notes
    # D E A / F# E D. Water reaches the last field only on the reprise.
    p = 5/12
    s = Chamber(24*6*p, 611)
    part(s, 0, p, '1-25-- 3-21-- b--1-2 a--...', 'qin', .40, -.24)
    part(s, 4, p, '.125-- 6-535- 3--21- 2---..', 'flute', .142, .17)
    part(s, 8, p, 'b-13-- 5-6-53 2--1-b a---.b', 'silk', .141, -.11)
    part(s, 12, p, '1-2-56 7--65- 6-53-2 5---..', 'flute', .161, .15)
    part(s, 16, p, '1-25-- 6-57-- 8-765- 3--.12', 'silk', .172, -.09)
    part(s, 16, p, '...1-2 3---.. 5--32- 1---..', 'zheng', .27, .33)
    part(s, 20, p, '5-32-1 b-12-- 1---.. ......', 'flute', .139, .13)
    for i, key in enumerate('DGBS' 'DGFA' 'BGEA' 'DGEA' 'DBGF' 'SGDD'):
        t = i*6*p
        low, mid, fifth, high = VOICES[key]
        if 1 < i < 23:
            s.line(t, low, 6*p+.26, .072 if i < 12 else .096, .09, 'silk', .52)
        if 8 <= i < 21:
            s.line(t+.12, fifth, 6*p+.11, .064, -.32, 'silk', .62)
        if i < 4 or i >= 21:
            s.qin(t+.017, mid, .25, .18)
            if i in (1, 3, 22, 23):
                s.qin(t+3.8*p, fifth+12, .117, .38, harmonic=True)
            continue
        # From two widely spaced strokes to a flowing six, then thin out again.
        pattern = (mid, None, fifth, high, None, fifth)
        if 11 <= i <= 18:
            pattern = (mid, fifth, high, mid+12, fifth+12, high)
        for j, n in enumerate(pattern):
            if n is not None:
                s.pluck(t+j*p+s.rng.uniform(.008, .039), n,
                        .29 if j == 0 else .181, -.36 if j < 3 else .33, 1.41)
    s.qin(23*6*p+.24, 62, .22, -.23, -.19)
    return s


def margin():
    # 卷边新墨. The low desks run out of breath before the tonic. Far across
    # the stereo field a younger hand completes the line and then changes it.
    p = .5
    s = Chamber(16*8*p, 612)
    part(s, 0, p, '3---2-1- b---.... 2-3-5--3 2---....', 'silk', .149, -.24, -12)
    part(s, 0, p, '........ ....b-13 ........ ....1--.', 'zheng', .421, .35)
    part(s, 4, p, 'b-1-2--- 3--21--- a-b-1-2- b----...', 'horn', .132, -.18)
    part(s, 4, p, '....3-56 5---.... ....2-3- 5--31---', 'zheng', .356, .35)
    part(s, 8, p, ' '.join(THEME.split()[:2]), 'flute', .16, .18)
    part(s, 10, p, 'b-1-2-35 6--57--- 8-76-53- 5---.32-', 'silk', .164, -.16)
    part(s, 12, p, '3---2-1- b---1-2-', 'horn', .091, .22, -12)
    part(s, 14, p, '1--2b-a- 1----...', 'qin', .337, .27)
    for i, key in enumerate('BGES' 'EGFB' 'DGBG' 'EFSD'):
        t = i*8*p
        low, mid, fifth, high = VOICES[key]
        if i > 0:
            s.line(t, low, 8*p+.31, .071 if i < 8 else .092, .08, 'silk', .79)
        if 4 <= i <= 13:
            s.line(t+.18, fifth, 8*p+.13, .061, -.34, 'silk', .71)
        if 8 <= i <= 13:
            s.line(t+.26, high, 8*p-.1, .051, .34, 'ah', .67)
        if i in (0, 2, 15):
            s.qin(t+.86, mid, .179, -.33, harmonic=True)
        elif i < 8 or i == 14:
            s.qin(t+.12, mid, .216, -.35)
            s.qin(t+2.85*p, fifth, .174, -.24, .18)
        else:
            for j, note in zip([0, 1.5, 3, 5, 6.5], [mid, fifth, high, fifth+12, high]):
                s.qin(t+j*p+.026, note, .211 if j == 0 else .153,
                      -.29 if j < 3 else .32, harmonic=j > 4)
    s.qin(62.46, 69, .128, .37, harmonic=True)
    return s


def shore():
    # 一阶天外. A wide, suspended first step. Compound quadruple time takes
    # over under the boat, with a quiet statement from home between two crests.
    p = .25
    s = Chamber(20*12*p, 613)
    part(s, 0, p, '1----25----- 6-----7----- 8----76--5-- 3-------....', 'ah', .187, .19)
    part(s, 0, p, '1-----5----- 3-----5----- 6-----5--3-- 2--------...', 'horn', .146, -.23, -12)
    part(s, 4, p, '3--5--6----5 7-----6--5-- 3--2--1----b 2-------.ab1', 'silk', .178, -.18)
    part(s, 8, p, '1----25----- 3--2--1----- b--1--2--3-- 5-------.356', 'flute', .162, .12)
    part(s, 12, p, '7----68----- 9-----8--7-- 6--5--7----8 5--------.32', 'silk', .195, -.09)
    part(s, 12, p, '1-----3----- 5-----3--2-- 1--2--3----- 2-------....', 'horn', .139, .28)
    part(s, 16, p, '6--5--3----2 1-----b--a-- b----12----- 1--------...', 'flute', .138, .19)
    for i, key in enumerate('DBGS' 'BHDG' 'DGBS' 'DFGA' 'BGSD'):
        t = i*12*p
        low, mid, fifth, high = VOICES[key]
        crest = i < 4 or 12 <= i < 16
        for n, pan, gain in [(low, .07, .112), (mid, -.43, .092), (fifth, .37, .083)]:
            if crest or n == low or (i < 18 and n == fifth):
                s.line(t, n, 12*p+.37, gain, pan, 'silk', .48 if crest else .75)
        if crest:
            s.line(t+.07, high, 12*p+.18, .081, -.27, 'ah', .52)
        if i in (0, 12):
            s.bell(t+.026, 62 if i else 50, .32)
            s.cloud(t, .67)
        if 3 <= i < 8 or 11 <= i < 16:
            if i != 12:
                s.drum(t+.021, 56, .42)
            s.drum(t+7*p, 82, .206, .23)
            if i in (3, 7, 11, 15):
                for j in range(3):
                    s.drum(t+(9+j)*p, 96-j*14, .165+.065*j, -.29)
        if 2 <= i < 17:
            for j, n in enumerate([mid, fifth, high, fifth+12, high, fifth]):
                delay = (0, 2, 3, 6, 8, 10)[j]
                if 8 <= i <= 10 and j % 2:
                    continue
                s.pluck(t+delay*p+.058, n, .31 if j%3 == 0 else .212,
                        -.37 if j%2 else .29, 1.46)
        elif i >= 17:
            s.qin(t+.105, mid, .27, -.22)
            s.qin(t+7*p, fifth+12, .178, .3, harmonic=True)
    return s


SCORES = {'bankside-lesson': (bankside, .62), 'margin-answered': (margin, .54),
          'far-shore': (shore, .97)}

if __name__ == '__main__':
    for cue in sys.argv[1:] or SCORES:
        compose, room = SCORES[cue]
        compose().master(cue, loop=True, directory=MASTERS.with_name('nascent-endings-v1'), room=room)
