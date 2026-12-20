"""Close-miked strings and recurring melodic figures for the story scenes."""
import numpy as np

from ensemble import clock, TAU
from orchestra import Hall, MASTERS

# Lu Chi's unfinished descent, and Su Wanning's rising answer.
LU = (67, 64, 62, 59)
SU = (67, 69, 74, 76, 74, 71)


class Chamber(Hall):
    def qin(self, at, key, level=.35, pan=-.25, bend=0, harmonic=False):
        """Stopped silk string with a slow left-hand slide or a glassy harmonic."""
        t = clock(3.9)
        freq = 440*2**((key-69)/12)
        finger = np.maximum(0, t-.13)
        travel = finger-.19*(1-np.exp(-finger/.19))
        phase = TAU*freq*(t + travel*(2**(bend/12)-1))
        phase += .052*np.sin(29*t)*np.minimum(1, t*3)
        partials = (1, .19, .108, .042) if harmonic else (1, .51, .21, .08, .09, .06, .025)
        x = sum(a*np.sin(i*phase*(1+.00009*i*i)+i*.32)*np.exp(-t*(1.03+.128*i*i))
                for i, a in enumerate(partials, 1))
        self.add(at, x*np.minimum(t/.006, 1), level, pan)

    def melody(self, at, step, notes, level, instrument, pan=0, slide=-.24):
        """Notes are (pitch, beats) pairs. A rest advances the same local clock."""
        for i, (note, beats) in enumerate(notes):
            duration = step*beats
            if note is not None:
                gain = level*(1 if i%3 == 0 else .88)
                if instrument == 'qin':
                    self.qin(at, note, gain, pan, slide if duration > 1 else 0)
                else:
                    self.line(at, note, duration+.048, gain, pan, instrument,
                              min(.17, duration*.21), slide if duration > .59 else 0)
            at += duration

    def write(self, cue, room=.57):
        film = cue.startswith('cinema-')
        directory = MASTERS.with_name('original-v1' if film else 'emotion-v1')
        self.master(cue, loop=not film, directory=directory, room=room)
