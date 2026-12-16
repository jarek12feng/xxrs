"""Sixteen bars per fight. A shared descending figure migrates between voices."""
from ensemble import Score


def battle(name, beat, roots, strikes, lead, kind):
    s = Score(64*beat,42+kind)
    # Half-time gaps in the middle leave room for the player's own attack accents.
    for bar in range(16):
        t = bar*4*beat
        root = roots[bar%8]
        spare = bar in (6,7,12)
        drive = .64 if spare else (1.12 if bar >= 8 else 1)
        s.chord(t,[root, root+7],4.25*beat,.115*drive,.09)
        for j in (strikes[bar%len(strikes)] if not spare else [0,6]):
            accent = j in (0,6,8,12)
            s.drum(t+j*beat/4,[64,108,79,132][j%4],drive*(.96 if accent else .54),.14 if j else -.12)
        if not spare:
            for j in ([2,5,9,14] if bar%2 else [3,7,10,13]):
                s.drum(t+j*beat/4,215,.13,.42,True)
        pulse = [0,7,12,7,0,12,7,12] if bar%2==0 else [0,7,12,14,12,7,5,7]
        if kind==3:
            pulse = [0,None,12,7,None,13,12,None]
        if kind==4:
            pulse = [0,12,7,12,0,12,7,14]
        for j,interval in enumerate(pulse):
            if interval is None or (spare and j%2): continue
            at = t+j*beat*.5
            s.string(at,root+12+interval,drive*(.64 if j%3==0 else .41),-.36,3.2)
            if kind in (1,4) and j%3==0:
                s.bow(at,root+12,beat*.59,.21,.26,attack=.02)
            if kind==4 and not spare:
                s.string(at+beat*.25,root+24,.3,.44,4.1)
        if bar%4==3:
            s.mist(t+beat*2.6,beat*1.38,.082,True,280,3800)
            if not spare:
                for j in range(4):
                    s.drum(t+(3+j/4)*beat,105,.22+.1*j,-.3)
        if bar in (0,8) and kind>=2:
            s.mist(t,3,.38,False,38,186)
            s.string(t,69 if kind==3 else 50,.76,.38,.76,bell=True)
    for start in (0,32):
        for pos,pitch,length in lead:
            at = (pos+start)*beat
            s.bow(at,pitch,length*beat,.163,.31,kind==3,-.6,.09)
            if start and kind!=3:
                s.bow(at,pitch-12,length*beat,.142,-.27,attack=.05)
            if kind==3:
                s.string(at+.32,pitch+12,.42,-.43,1.6,bell=True)
    s.save(name, -23.6, True)


def explore(deep):
    s = Score(40 if deep else 48,61+deep)
    step = 5 if deep else 6
    for i,root in enumerate([38,38,34,36,38,41,39,33]):
        t = step*i
        s.chord(t,[root,root+7],step+1.4,.075,1.8)
        s.mist(t,step,.018,False,280,1380,-.4)
        if deep:
            for pos in [0,.31,1.25,2.5,2.81,3.75]:
                s.drum(t+pos,76,.24 if pos in (0,2.5) else .12)
            s.run(t+.62,.31,[root+19,root+24,None,root+26,root+24],.23,-.3,2)
        if i in (1,4,6):
            s.bow(t+.73, [65,63,62][(1,4,6).index(i)],3,.084,.25,True,-1,.94)
    for i,(at,n) in enumerate([(1.1,62),(2.46,69),(7.3,65),(11.6,64),(16,62),(17.2,57),
                                (24,72),(26.7,69),(27.4,65),(32,64),(36.9,61)]):
        pan = .53*(-1)**i
        s.string(at,n,.22,pan,.93,bend=-.28)
        s.string(at+.57,n,.071,-pan,.83,bell=True)
    s.save('sealed-depths' if deep else 'hollow-stone',-25,True,.32)


if __name__ == '__main__':
    battle('crossing-blades',.5,[38,38,36,33,38,41,36,33],
           [[0,3,6,8,12],[0,4,7,10,12,14],[0,6,8,11,14]],
           [(3,69,1),(4,72,2),(6,69,1),(7,67,1),(8,65,3),(12,64,2),(14,62,1),
            (19,62,1),(20,65,1.5),(22,67,1),(23,69,3),(26,67,1),(27,65,1),(28,64,2)],0)
    battle('iron-pass',.45,[38,34,36,33,38,36,34,33],
           [[0,2,6,8,10,13,15],[0,3,6,9,12,14]],
           [(1,50,1.5),(3,57,.9),(4,58,3),(7,57,.8),(8,55,2),(10,53,2),(12,52,3),
            (16,62,3),(19,65,1),(20,67,1),(21.5,65,1),(23,62,3),(26,60,2),(28,57,3)],1)
    battle('sky-weight',.56,[38,38,38,36,34,34,36,33],
           [[0,3,8,14],[0,6,8,10,12,15]],[(0,57,4),(5,53,2),(8,50,6),(16,53,4),(21,58,3),(25,55,3),(28,52,3)],2)
    battle('split-echo',.48,[38,39,38,33,38,39,41,33],
           [[0,7,10],[0,3,6,12,14]],[(1,69,2),(5,70,2),(9,69,2),(12,64,3),(17,65,4),(22,63,2),(25,60,3),(28,61,2)],3)
    battle('heavens-close',.42,[38,36,34,33,38,41,39,33],
           [[0,3,6,8,10,12,15],[0,2,4,7,9,12,14,15]],
           [(0,62,2),(2,65,1),(3,67,1),(4,69,3),(7,72,1),(8,70,2),(10,69,1),(11,65,1),(12,64,3),
            (16,69,2),(18,72,2),(20,77,3),(23,76,1),(24,75,3),(27,70,1),(28,69,3)],4)
    explore(False)
    explore(True)
