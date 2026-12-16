"""药车与古渡. Render with python3 -B tools/score/caravan.py."""
from ensemble import Score


def sing(s, t, beat, notes, gain, pan=.24, flute=True):
    for offset, n, length in notes:
        s.bow(t + offset * beat, n, length * beat, gain, pan, flute, -.45, .12)


def caravan(phase):
    # A pair of bells, D A, followed by a human answer. In the empty yard
    # the answer is absent and the second bell is heard from far off.
    beat = [.46, .68, .57][phase]
    s = Score(64 * beat, 814 + phase)
    bass = [
        [38, 43, 38, 45, 47, 43, 45, 38],
        [47, 45, 43, 40, 47, 43, 45, 47],
        [38, 43, 47, 45, 43, 38, 45, 38],
    ][phase]
    for bar, root in enumerate(bass):
        t = bar * 8 * beat
        s.chord(t, [root, root + 7], beat * 8.3, .096, .5)
        if phase == 0:
            s.run(t, beat, [root+12, root+19, None, root+24, root+12, None, root+19, root+24], .39, -.34)
            for offset in [0, 3.5, 4, 6]:
                s.drum(t+offset*beat, 94 if not offset else 161, .26 if not offset else .18, -.2, bool(offset))
        elif phase == 1:
            s.run(t, beat, [root+12, None, root+19, root+24, None, None, root+19], .31, -.19, .85)
        else:
            s.run(t, beat, [root+12, root+19, root+24, None, root+19, None, root+24], .34, -.28, 1.05)
            if bar in [0, 3, 6]:
                s.run(t+.5*beat, beat/2, [62, 64, 69], .32, .44, 1.2)
    for b in [0, 32]:
        s.string((b+1)*beat, 74, .14 if phase == 1 else .34, -.25, .76, bell=True)
        s.string((b+(5 if phase == 1 else 2.5))*beat, 81, .085 if phase == 1 else .23, .31, .86, bell=True)
    # Each phrase leaves space for a spoken turn.
    phrases = [
        [(3,62,1),(4,64,1),(5,69,2.5),(8,67,1.5),(9.5,64,.5),(10,62,2),(13,59,2.7),
         (17,62,1),(18,64,.65),(19,69,2),(21,71,1),(22,74,2.6),(25,71,1.4),(27,69,2.4),
         (36,71,1.4),(38,74,2),(41,76,1),(42,74,1),(43,71,1.7),(45,67,2.5),
         (49,69,2),(51,71,1.2),(53,64,2),(55,62,4.4)],
        [(6,62,2.2),(8,64,1.5),(10,69,3.3),(15,64,2.1),(18,62,3),(22,59,3.8),
         (36,71,2.4),(39,69,2),(42,67,3.6),(46,64,2),(49,62,2.6),(52,64,1.8),(55,59,4.4)],
        [(3,62,1),(4,64,1),(5,69,2.8),(8,71,2),(10,74,3),(14,71,1),(15,69,2),
         (19,66,2.4),(22,64,1.7),(24,62,3),(28,57,2.9),
         (35,67,1),(36,69,1),(37,71,3),(40,74,1.4),(42,76,1.4),(44,74,3.7),
         (49,71,2),(51,69,1.5),(53,64,2.8),(56,62,4.6)],
    ][phase]
    sing(s, 0, beat, phrases, [.24, .14, .21][phase], .27, phase != 1)
    if phase == 2:
        sing(s, 0, beat, [(12,55,3),(15,59,2),(17,62,3.8),(30,57,2),(32,62,4),
                          (43,62,3),(46,66,3),(49,64,2.6),(52,57,3),(56,50,5)], .13, -.34, False)
    s.save(['cart-bells', 'empty-yard', 'homeward-cart'][phase], -24.5, loop=True, room=.2)


def ferry(alone=False):
    # The lower line begins alone. A brief answer precedes the duet so even a short visit catches it.
    beat = .64
    s = Score(beat*64, 617)
    for i,root in enumerate([43, 48, 40, 38, 43, 48, 38, 43]):
        t = i*beat*8
        s.chord(t, [root, root+7], 8.4*beat, .081, .65)
        s.run(t,beat,[root+12,None,root+19,root+24,None,root+19,None,root+24],.33,-.38,1.1)
    sing(s,0,beat,[(1,55,2.8),(4,62,1),(5,64,2),(7,67,3.4),(11,64,1.7),(13,60,2.8),
                  (20,59,3.3),(24,57,4.8),(32,55,2.8),(35,62,2),(37,64,2),(39,67,3.2),
                  (43,64,3.2),(48,62,3),(51,57,3.8),(56,55,5)],.156,-.18,False)
    if alone:
        # Only the ripples answer the first phrase. Pick up the last fragment
        # in the same register just before she rolls up the chart.
        for start in [16, 40]:
            s.run(start*beat, beat, [67,None,62,59,None,None,57], .23, .34, 1.14)
        sing(s,0,beat,[(53,60,1),(54,59,1.6)],.125,-.18,False)
        s.save('one-brush',-24.5,loop=True,room=.23)
        return
    sing(s,0,beat,[(3.25,67,1.2),(4.75,69,.75),(5.75,71,1.75),(9,74,1.4),(11,71,1.8)],.16,.34)
    sing(s,0,beat,[(16,67,2.7),(19,74,1),(20,76,2.6),(23,74,2),(25,69,3.6),
                   (34,71,2.6),(37,74,2),(39,76,3.8),(43,72,2.8),(46,69,2),
                   (49,67,1.6),(51,64,2.8),(54,62,2),(56,67,4.8)],.19,.34)
    s.save('two-brushes',-24.5,loop=True,room=.23)


if __name__ == '__main__':
    for phase in range(3):
        caravan(phase)
    ferry()
    ferry(True)
