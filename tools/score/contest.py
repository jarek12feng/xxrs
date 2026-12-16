"""The terrace call returns over two competing string lines in the last round."""
from ensemble import Score
from moments import theme

CALL = [62, 69, 71, 74, 76, 74, 71, 69]


def terrace():
    s = Score(40)
    for i,root in enumerate([38,43,45,38,47,43,45,38]):
        at = i*5
        s.chord(at,[root,root+7],5.25,.115,.73)
        for j in [0,1.875,2.5,4.375]:
            s.drum(at+j,83 if j==0 else 151,.49 if j==0 else .26,.15)
        s.run(at,.625,[root+12,None,root+19,root+24,root+19,None,root+12],.37,-.29)
    for at in (0,20):
        s.string(at+.15,62,.44,.37,.74,bell=True)
        theme(s,[(at+2.5+i*1.25,n,1.14) for i,n in enumerate(CALL)],.2)
        s.run(at+13.75,.625,[74,71,67,69,None,64,62],.39)
    s.save('terrace-call',-24,True)


def match(final):
    beat = .43 if final else .5
    s = Score(64*beat)
    for i,root in enumerate([38,38,36,33,38,41,43,45,38,36,34,33,38,43,36,33]):
        t = 4*beat*i
        s.chord(t,[root,root+7],4.12*beat,.11,.14)
        for j in ([0,3,6,8,11,14] if i%2==0 else [0,4,7,10,12]):
            s.drum(t+j*beat/4,73 if j%4==0 else 128,.75 if j%4==0 else .42)
        answer = [12,19,24,19,26,24,19,12] if i%2 else [12,19,24,26,31,26,24,19]
        s.run(t,.5*beat,[root+j for j in answer],.54,.38*(-1)**i,2.45)
        if final:
            for j in [0,1.5,2,3.5]:
                s.bow(t+j*beat,root+12,.55*beat,.235,-.26,attack=.024)
            for j in [2,5,9,13,15]:
                s.drum(t+j*beat/4,197,.23,.32,True)
            if i%4==3:
                s.mist(t+beat*2,beat*2,.05,True)
                s.run(t+beat*2,.25*beat,[57,60,62,65,67,69,72,74],.49,-.33,3.35)
    for start in (0,32):
        phrase = [62,69,72,74,77,74,72,69] if final else [62,69,72,74,76,74,72,69]
        theme(s,[((start+t)*beat,n,d*beat) for t,n,d in zip(
            [1,2.5,3.5,4,8,9,10.5,12],phrase,[1.5,1,.6,2.9,1.1,1.5,1.5,2.9])],.27,not final)
        theme(s,[((start+t)*beat,n,d*beat) for t,n,d in
                 [(16,57,3),(19,62,1),(20,65,2),(22,62,2),(24,60,2),(26,55,1.5),(28,57,2)]],.205,False,-.31)
    s.save('last-banner' if final else 'trade-moves',-23.7,True)


if __name__ == '__main__':
    terrace()
    match(False)
    match(True)
