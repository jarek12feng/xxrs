"""Seven seconds by the water. The flute takes up the opening plucked notes."""
from ensemble import Score


def pool():
    s = Score(7.2, seed=1848)
    s.chord(0, [43, 50], 2.55, .11, .4)
    s.run(.12, .44, [62, 67, 69], .49, -.23, .98)
    s.string(1.53, 79, .18, .38, .94, bell=True)
    s.mist(1.75, 1.29, .025, True, 220, 3100)
    s.run(2.48, .14, [50, 57, 62, 67, 69, 74], .285, -.24, 1.28)
    s.mist(3.04, 2.2, .032)
    s.chord(3.05, [43, 50, 59], 2.18, .142, .22)
    s.chord(5.06, [38, 45, 54], 2.1, .13, .32)
    for at, pitch, duration in [(3.02, 62, .53), (3.45, 67, .56), (3.9, 69, 1.03),
                                (4.76, 71, .41), (5.06, 74, 1.83)]:
        s.bow(at, pitch, duration, .22, .18, True, -.48, .1)
    s.run(5.05, .38, [50, 57, 62], .41, -.34, .85)
    s.save('cinema-coming-of-age', -22, room=.235, folder='original-v1')


if __name__ == '__main__':
    pool()
