"""Score to picture. The boat phrase D A D E A returns at the final crossing."""
from ensemble import Score, RATE, clock
from moments import lift, theme


def foundation():
    s = Score(18)
    s.chord(.05,[38,45],6.4,.105,2)
    s.run(.48,1.15,[50,57,62,64],.4,-.23,.77)
    for i,at in enumerate([4,5.22,6.3,7.46,8.42,9.18,9.74,10.04]):
        s.drum(at,86,.19+i*.056)
        s.string(at,[45,50,57,62,66,69,74,76][i],.43)
    s.chord(6.95,[45,52],3.38,.19,1.9)
    lift(s,10.7,38,3.28)
    theme(s,[(10.82,62,1.21),(12,69,1.21),(13.24,74,1.42),(14.64,76,.71),(15.34,81,2.37)],.33)
    s.chord(13.24,[43,50,59],2.01,.17)
    s.chord(15.22,[38,45,54],2.72,.18)
    s.run(13.24,.36,[55,62,67,71,74,76,78,81],.39)
    s.save('cinema-foundation',-17.7,folder='original-v1')


def golden():
    s = Score(20)
    s.chord(.1,[33,40],6.7,.11,1.4)
    s.run(.42,1.24,[57,64,69],.41)
    for i,at in enumerate([3.5,4.9,6.2,7.5,8.6,9.35,9.83,10.14,10.32]):
        s.drum(at,83 if i%2 else 55,.31+.069*i)
        s.string(at,[45,52,55,57,60,64,67,69,72][i],.44,(-1)**i*.42,2)
    s.chord(6.83,[40,47,55],3.8,.25,2.3)
    s.audio[round(10.38*RATE):round(11.1*RATE)] *= fade(.72)
    lift(s,11.1,45,3.1,False)
    s.chord(13.7,[41,48,57],2.84)
    s.chord(16.4,[45,52,60],3.56)
    s.run(12.64,.21,[57,60,64,67,69,72,76,79,81],.52)
    theme(s,[(11.3,57,1.5),(12.74,64,.95),(13.7,72,2.65),(16.4,69,3.42)],.33,False)
    s.save('cinema-golden',-17.7,folder='original-v1')


def fade(length):
    return (1-clock(length)/length)[:,None]**3


def nascent():
    s = Score(25)
    s.mist(0,3,.32,False,44,196)
    s.drum(.19,55,.89)
    s.string(.4,38,.56,0,.9)
    s.run(4.54,1.31,[50,57,62],.45)
    s.chord(5.7,[38,45],3.13,.13,2.32)
    lift(s,9,38,4.33)
    s.chord(13,[43,50,59],3.6,.165)
    s.chord(16,[47,54,62],3.67,.17)
    s.chord(19.4,[45,52],2.6,.14)
    s.chord(21.65,[38,45,54],3.27,.16)
    theme(s,[(9.36,66,2.18),(11.48,69,1.52),(13,71,2.95),(16,74,2.2),
             (18.23,78,1.2),(19.42,76,2.15),(21.61,74,3.22)],.32,True,.4)
    theme(s,[(16.44,62,2.16),(18.67,66,1.22),(19.88,64,2.12),(22.07,62,2.61)],.15,False,-.48)
    s.run(10.25,.68,[50,57,62,66,67,71,74,79,76],.41,-.37)
    s.save('cinema-nascent',-18,room=.25,folder='original-v1')


def ascend():
    s = Score(30)
    s.chord(.12,[38,45],6.87,.12,1.8)
    s.string(.62,38,.52,0,.57)
    theme(s,[(2.1,57,2.43),(4.8,62,2.28)],.205)
    s.chord(6,[43,50],4.2,.11)
    s.run(6.6,1.22,[50,57,62,64,69],.5,-.23,.82)
    s.chord(9.85,[38,45,54],4.98,.16,1.3)
    theme(s,[(10.4,69,1.52),(11.95,66,1.43),(13.42,62,1.24)],.21)
    for i,(at,root) in enumerate([(14.7,38),(16.65,43),(18.6,45)]):
        s.chord(at,[root,root+7,root+14],2.12,.166+i*.04)
        s.drum(at,68,.66+.16*i)
        s.drum(at+.97,103,.46+.1*i)
        s.run(at,.243,[root+12,root+19,root+24,root+26,root+31,root+26,root+24,root+19],.49,-.3,1.98)
    theme(s,[(14.73,62,.91),(15.59,69,1.1),(16.65,71,1.12),(17.71,74,.87),
             (18.6,76,1),(19.55,81,.87),(20.5,86,3.14)],.38)
    lift(s,20.5,38,3.57)
    s.chord(20.5,[50,57,66],3.41,.21,.11)
    s.string(20.55,86,.36,-.36,.61,bell=True)
    # Hold only the two low notes under the footprints. The final drop belongs to the film.
    s.string(25.2,62,.31,-.22)
    s.string(26.8,50,.32,.25)
    s.save('cinema-ascend',-18.3,room=.25,folder='original-v1')


if __name__ == '__main__':
    foundation()
    golden()
    nascent()
    ascend()
