"""陆迟的家书。Use the same falling cadence at the ferry, over tea and in the snow."""
from ensemble import Score


def letter(phase):
    beat = [.57, .72, .60][phase]
    s = Score(64 * beat, 322 + phase)
    roots = [
        [40, 43, 38, 45, 40, 43, 45, 40],
        [40, 38, 43, 40, 45, 43, 38, 40],
        [43, 40, 43, 38, 43, 45, 38, 43],
    ][phase]
    for i, root in enumerate(roots):
        t = 8 * i * beat
        s.chord(t, [root, root+7], 8.4*beat, .077, .52)
        notes = [12, None, 19, 24, None, 19, None, 12] if phase != 1 else [12, None, None, 19, None, None, 24]
        s.run(t, beat, [root+n if n else None for n in notes], .33, -.28, 1.08)
        if phase == 0 and i % 4 == 0:
            for k, note in [(0,76), (.75,74), (3,71)]:
                s.string(t+k*beat, note, .12, .48, 1.25, bell=True)
        if phase == 2:
            s.run(t+beat*4, beat/2, [root+24, None, root+19, root+24], .21, .40, 1.45)

    # An unfinished line on the letter. Answer it in a lower register over tea.
    phrase = [(1,67,1.6),(3,64,1),(4,62,2),(7,59,2.5),(11,62,1.8),(13,64,2.5)]
    replies = [
        [(18,67,2.3),(21,69,2.4),(24,64,2),(26,62,2.8),
         (48,69,1.5),(50,71,2.2),(53,67,2),(56,64,4.8)],
        [(16,55,3),(20,59,3.8),(24,57,2.7),(27,55,2.5),
         (48,59,2),(51,57,3),(55,52,5.8)],
        [(16,71,2.2),(19,69,2),(21,67,3.6),(26,62,1.4),(28,64,2),
         (48,71,2),(50,74,1.6),(52,69,2.8),(56,67,5)],
    ][phase]
    for start in [0, 32]:
        for k, n, length in phrase:
            s.bow((start+k)*beat, n, length*beat, .19, .18, phase == 0, -.28, .14)
    for k, n, length in replies:
        s.bow(k*beat, n, length*beat, .19, -.14, phase == 2, -.36, .15)
    if phase == 2:
        for k, n, length in [(3,52,3),(7,55,3),(12,59,2),(20,62,3),(24,57,4),(39,59,3),(55,55,5)]:
            s.bow(k*beat, n, length*beat, .116, -.35)
    s.save(['ferry-letter', 'crooked-stroke', 'winter-tea'][phase], -23.5, loop=True, room=.20)


if __name__ == "__main__":
    for stage in range(3):
        letter(stage)
