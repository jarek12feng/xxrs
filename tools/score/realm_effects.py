"""Rebuild the realm action Foley and tuned gestures with numpy and soundfile."""
from pathlib import Path
import numpy as np
import soundfile as sf

DEST = Path(__file__).resolve().parents[2] / 'public/audio/realm-actions-v1'
DEST.mkdir(exist_ok=True)
RATE = 44100
rng = np.random.default_rng(1222)


def gesture(name, length, notes, textures):
    t = np.arange(round(RATE * length)) / RATE
    y = np.zeros_like(t)
    for start, hz, decay, amp in notes:
        u = np.maximum(0, t - start)
        strike = np.sin(2*np.pi*hz*u) + .21*np.sin(2*np.pi*hz*2.01*u)
        y += amp * strike * (1-np.exp(-240*u)) * np.exp(-u/decay)
    # A band-limited bed with a separate onset and decay for each material.
    freq = np.fft.rfftfreq(len(y), 1/RATE)
    for start, low, high, rise, decay, amp in textures:
        u = np.maximum(0, t-start)
        noise = np.fft.rfft(rng.normal(size=len(t)))
        noise *= np.minimum(1, freq/low)**2 / (1+(freq/high)**4)
        air = np.fft.irfft(noise, n=len(y))
        y += air / np.std(air) * amp * (1-np.exp(-u/rise)) * np.exp(-u/decay)
    y *= np.clip((length-t)/.08, 0, 1)
    y *= min(.55/np.max(np.abs(y)), .085/np.std(y))
    sf.write(DEST/(name+'.ogg'), y, RATE, subtype='VORBIS')


# Work follows the three 1.2 s action beats. Services and exchanges are interruptible.
gesture('vein-flow', 3.32, [(0,147,.35,.6),(1.21,294,.52,.52),(2.38,660,.25,.33),(2.55,880,.28,.24)],
        [(0,60,190,.1,.5,.3),(1.08,400,2700,.38,.84,.64),(2.3,1200,4800,.11,.29,.2)])
gesture('tide-still', 3.42, [(1.18,196,.5,.68),(1.2,392,.6,.26),(2.41,784,.31,.23)],
        [(0,90,1400,.4,.73,.8),(1.12,45,120,.06,.48,.53),(2.25,680,2600,.22,.5,.29)])
gesture('rift-bind', 3.39, [(0,110,.55,.28),(1.17,220,.71,.48),(1.32,330,.6,.36),(2.38,440,.4,.44),(2.4,881,.22,.16)],
        [(0,160,1900,.21,.6,.39),(1.23,65,230,.2,.46,.4),(2.39,245,800,.009,.09,.38)])
gesture('ward-link', 1.05, [(i*.14, hz,.23,.41) for i,hz in enumerate((392,587,784))],[(0,70,520,.08,.17,.23)])
gesture('stove-breath', 1.15, [(0,174,.41,.49),(.095,359,.29,.29)],[(.02,120,1300,.14,.27,.62),(.38,850,5600,.03,.19,.21)])
gesture('array-turn', 1.04, [(i*.105, hz,.15,.36) for i,hz in enumerate((294,440,587,880))],
        [(i*.105,450,1500,.003,.026,.36) for i in range(4)])
gesture('boat-home', 1.36, [(0,293.66,.39,.5),(.33,440,.38,.45)],[(.03,300,1800,.15,.46,.61)])
gesture('thunder-seal', .94, [(0,99,.22,.81),(.035,198,.18,.36),(.08,602,.12,.18)],[(0,44,157,.01,.25,.68),(.08,340,1350,.008,.08,.32)])
gesture('storm-wyrm', 1.04, [(.04,110,.25,.2)],[(0,550,3500,.023,.17,.35),(.105,95,240,.008,.25,.76),(.16,66,1750,.03,.28,.35)])
gesture('stove-cool', .94, [(0,326,.19,.32),(.09,163,.28,.29)],[(0,1100,5100,.05,.19,.32),(.09,300,1400,.06,.18,.27)])
gesture('pipe-seal', .91, [(.13,249,.21,.39),(.155,506,.18,.25)],[(0,850,3400,.015,.09,.34),(.12,270,770,.004,.049,.37)])

# In-world responses. Reserve the full chime for completion.
gesture('ward-bell', 1.13, [(0,294,.32,.6),(.02,588,.18,.18)],[(0,540,2120,.16,.3,.19)])
gesture('ward-lift', .91, [(0,392,.16,.26),(.2,588,.31,.26)],[(0,340,1520,.075,.19,.24)])
gesture('ward-cord', .8, [(.07,220,.16,.36),(.1,440,.17,.14)],[(0,480,1350,.013,.054,.43),(.11,120,530,.014,.083,.26)])
gesture('stone-wheel', 1.15, [(0,98,.34,.21),(.29,196,.29,.44)],[(0,90,500,.1,.21,.52),(.31,117,970,.006,.071,.32)])
gesture('slip-set', .71, [(0,392,.1,.31)],[(0,345,1200,.002,.04,.44),(.084,550,2890,.052,.127,.29)])
gesture('two-slips', .74, [(0,293.66,.14,.29),(.14,440,.15,.44)],[(x,440,1750,.002,.052,.41) for x in (0,.14)])
gesture('jade-chime', .81, [(0,784,.15,.4),(.03,1175,.19,.18),(.018,1976,.09,.08)],[(0,1070,4120,.002,.05,.16)])
gesture('cloud-split', .85, [(0,195,.13,.32),(.07,312,.17,.19)],[(0,480,2300,.025,.066,.38),(.078,135,810,.006,.108,.42)])
gesture('cloud-glint', .78, [(.08,784,.18,.23),(.112,1175,.12,.13)],[(0,1700,5560,.059,.091,.22)])
gesture('bronze-crack', .93, [(0,139,.24,.63),(.003,294,.29,.38),(.022,579,.17,.16)],[(0,90,470,.006,.1,.54),(.035,790,3650,.004,.041,.18)])

# The door resonates, a blade rings or a vessel exhales, then the pulse settles.
gesture('gate-awake', 2.42, [(0,98,.68,.55),(.03,197,.5,.23),(.28,392,.66,.23),(.42,590,.54,.11)],
        [(0,50,159,.02,.51,.44),(.12,360,1700,.28,.56,.32)])
gesture('gate-edge', 1.51, [(.085,392,.22,.39),(.09,1179,.36,.24),(.11,1764,.31,.14),(.17,98,.29,.43)],
        [(0,600,4900,.023,.077,.43),(.115,90,600,.012,.19,.54)])
gesture('gate-flow', 1.67, [(i*.082,hz,.3,.26) for i,hz in enumerate((196,294,392,587))],
        [(0,170,1080,.14,.35,.42),(.18,1400,4500,.18,.22,.19)])
gesture('gate-pulse', 1.69, [(0,82,.135,.82),(.235,98,.145,.62),(.44,294,.37,.25),(.48,440,.32,.16)],
        [(x,60,249,.012,.069,.5) for x in (0,.235)]+[(.28,340,2100,.12,.34,.24)])
# One tap on stone, two short hollow replies across the channel.
gesture('gate-answer', 1.83, [(0,146,.19,.48),(.018,354,.24,.19),(.58,208,.13,.34),(.59,417,.08,.26),
        (.865,196,.14,.39),(.87,392,.1,.24),(.98,98,.31,.36)],
        [(0,136,968,.003,.095,.49),(.57,480,2180,.003,.06,.5),(.86,487,2070,.003,.063,.48),(.43,230,1320,.15,.47,.2)])
