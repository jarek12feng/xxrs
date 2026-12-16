"""Original short stereo effects. Render with numpy and soundfile."""
from pathlib import Path
import numpy as np
import soundfile as sf

RATE = 44100
ROOT = Path(__file__).resolve().parents[1]


def render(name, length, peak):
    t = np.arange(int(RATE * length)) / RATE
    mix = np.zeros((len(t), 2))

    def note(start, hz, decay, weight, pan=0, sweep=0, attack=.004):
        age = np.maximum(0, t - start)
        phase = 2 * np.pi * (hz * age + sweep * .035 * (1 - np.exp(-age / .035)))
        env = (1 - np.exp(-age / attack)) * np.exp(-age / decay)
        angle = (1 + pan) * np.pi / 4
        mix[:] += (np.sin(phase) * env * weight)[:, None] * [np.cos(angle), np.sin(angle)]

    if name == "water-drop":
        note(.01, 985, .075, 1, -.18, -520)
        note(.018, 1735, .034, .28, -.21, -800)
        note(.14, 1318, .064, .32, .29, -480)
    elif name == "vault-bronze":
        # A chipped bronze lip. The short, brighter partials fall away
        # before the lower echo returns from the other side of the dais.
        for start, level, pan in [(0, 1, -.24), (.38, .29, .42)]:
            note(start, 146.8, .57, .64 * level, pan)
            note(start + .01, 293.6, .48, level, pan)
            note(start + .014, 296.2, .38, .38 * level, -pan)
            note(start + .03, 445, .29, .49 * level, pan)
            note(start, 973.2, .075, .28 * level, pan, 65, attack=.002)
    elif name == "stone-echo":
        for start, level, pan in [(0, 1, -.1), (.115, .44, .5), (.28, .22, -.52)]:
            note(start, 196, .1, level, pan)
            note(start, 589, .165, level * .63, pan)
            note(start, 1327, .038, level * .4, pan, 80)
    else:
        for i, key in enumerate([293.66, 440, 659.25, 880]):
            at = .02 + .14 * i
            note(at, key, .48, 1 - i * .14, -.35 + .21 * i, attack=.016)
            note(at, key * 2.007, .23, .21, .36 - .2 * i)
            note(at, key * 3.14, .075, .07, .15)
    mix *= np.minimum(1, (length - t) / .07)[:, None]
    mix *= peak / np.max(np.abs(mix))
    sf.write(ROOT / "audio-masters/original-v1" / (name + ".wav"), mix, RATE, subtype="PCM_16")
    sf.write(ROOT / "public/audio/original-v1" / (name + ".ogg"), mix, RATE, subtype="VORBIS")


if __name__ == "__main__":
    render("water-drop", .55, .26)
    render("vault-bronze", 2.2, .34)
    render("stone-echo", 1.05, .3)
    render("ring-awaken", 2.35, .46)
