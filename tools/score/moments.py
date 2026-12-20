"""One-shot pieces. Timings follow the saved reveal, never the inverse."""
from ensemble import Score


def theme(s, lines, gain=.34, flute=True, pan=.25):
    for at, n, duration in lines:
        s.bow(at,n,duration,gain,pan,flute,-.72,.11)


def lift(s, at, root, length, major=True):
    if major:
        s.mist(at-1.45,1.42,.052,True,160,3300)
    s.drum(at,73,.92)
    s.mist(at,2.6,.06)
    s.chord(at,[root,root+7,root+16 if major else root+15],length,.23,.16)
    s.run(at,.048,[root+12,root+19,root+24,root+31],.68,-.32,.82)
    s.string(at+.08,root+36,.36,.44,.85,bell=True)


def ceremonies():
    s = Score(3.6)
    s.run(.15,.21,[50,57,62,64],.42)
    s.chord(1.15,[50,57,66],2.38,.17,.1)
    s.run(1.16,.26,[69,74,76,81,None,78,76,74],.63,-.24)
    s.string(2.98,86,.22,.25,bell=True)
    s.save('first-orbit',-22)

    s = Score(7.2)
    s.string(.06,50,.8,0,.65,bell=True)
    for at in [.48,.95,1.82,2.26,2.4,3.6,4.8,5.4]:
        s.drum(at,76 if at in (.48,2.4,4.8) else 124,.58)
    lift(s,2.4,38,2.65)
    s.chord(.05,[38,45],2.31,.16)
    s.chord(4.8,[43,50,59],1.1)
    s.chord(5.8,[38,45,54],1.37)
    theme(s,[(.4,62,.85),(1.22,69,1),(2.4,74,1),(3.3,76,.51),(3.8,78,.89),
             (4.75,79,.55),(5.25,76,.52),(5.8,74,1.24)])
    s.run(3.6,.3,[62,66,69,74,71,67,64,69,62],.53)
    s.save('honoured-guests',-21.5)

    s = Score(7.2)
    s.run(.25,.55,[55,62,67,71,74,None,71,69,67,62,64,67],.5)
    s.chord(.22,[43,50],3.46,.13)
    s.chord(3.58,[48,55],1.6,.15)
    s.chord(5,[43,50],2.15,.14)
    theme(s,[(2.4,79,1.2),(3.6,76,.94),(4.46,74,.58),(5.03,71,1.62)],.19)
    s.save('shared-tea',-24)

    s = Score(4.5)
    for i in range(5):
        s.drum(.28+.156*i,103,.22+.106*i)
    s.run(1.1,.16,[50,57,62,66,69,74,76,78,81],.75)
    s.drum(1.1,73,.94)
    s.chord(1.1,[38,45,54],1.53)
    s.chord(2.68,[50,57,66],1.78)
    theme(s,[(1.11,62,.43),(1.52,69,.5),(2.02,71,.62),(2.68,74,1.75)],.43,False)
    s.save('top-of-the-roll',-22)


def flight(lesson):
    s = Score(15 if lesson else 9.4)
    start = 5.9 if lesson else .4
    if lesson:
        s.run(.24,.58,[50,57,62,None,64,62,57],.46)
        s.chord(.2,[38,45],3.8,.14)
        s.mist(3.2,2.52,.045,True)
        s.run(4,.31,[50,54,57,62,64],.42)
    for i,root in enumerate([38,43,47,45,38]):
        at = start+i*1.56
        s.chord(at,[root,root+7],1.83,.12,.26)
        s.run(at,.26,[root+12,root+19,root+24,root+26,root+24,root+19],.33,-.33,2)
        if i<4:
            s.drum(at,88,.34)
            s.drum(at+1.04,154,.2,.27)
    theme(s,[(start+t,n,d) for t,n,d in [(0,62,.54),(.52,69,.54),(1.04,71,.54),(1.56,74,1.07),
        (2.6,76,.52),(3.12,78,.8),(3.9,81,.72),(4.68,76,.6),(5.2,74,.54),(5.72,71,.51),(6.24,74,1.85)]],.37)
    s.mist(start+1.56,2,.05)
    s.save('sword-lesson' if lesson else 'first-sword-flight',-23,folder='journey-v1')


def vows(su):
    s = Score(25 if su else 15)
    # Two answers in thirds, converging when the tokens are exchanged.
    for i,root in enumerate([41,46,48,41,46,48,41,43,46,41] if su else [41,46,48,41,46,41]):
        t = .1+2.4*i
        s.chord(t,[root,root+7],2.65,.096,.45)
        s.run(t,.4,[root+12,root+19,root+24,None,root+19,root+12],.32,-.3)
    theme(s,[(.42,65,1.1),(1.55,69,.62),(2.18,72,1.31),(3.56,74,.92),(4.52,72,1.4),
             (6,67,1.25),(7.25,69,.65),(7.94,72,1.12),(9.4,77,1.68),(11.1,74,.8),(12,72,2)],.25)
    s.run(9.4,.084,[65,69,72,77,81],.45,.05,.8)
    if su:
        theme(s,[(13.6,69,.72),(14.4,72,1.1),(15.6,77,1),(16.7,79,.65),(17.35,81,1),
                 (18.45,84,1.6),(20.12,81,.8),(21,79,.64),(21.7,77,2.73)],.24)
        theme(s,[(15.6,65,1.14),(16.8,67,1.45),(18.46,69,1.6),(20.18,72,1.46),(21.74,65,2.83)],.13,False,-.32)
        s.run(18.45,.11,[58,65,69,74,77,81],.38)
    s.save('cinema-vow-su' if su else 'cinema-vow',-18,folder='original-v1')


def farewell():
    s = Score(9)
    s.chord(.12,[35,42],4.84,.11,1.3)
    s.chord(4.42,[38,45],3.92,.083,.8)
    theme(s,[(.23,74,1.14),(1.45,71,.83),(2.45,69,1.46),(4.25,66,1.8),(6.32,62,1.83)],.16,False)
    for t,n in [(.14,59),(1.7,66),(3.23,62),(5.16,57),(7.2,47)]:
        s.string(t,n,.38,-.32,.81,bend=-.26)
    s.save('cinema-farewell',-18.7,room=.28,folder='original-v1')


if __name__ == '__main__':
    ceremonies()
    flight(True)
    flight(False)
    # Su Wanning's score is now rendered with the other cuts in story_films.py.
    vows(False)
    farewell()
