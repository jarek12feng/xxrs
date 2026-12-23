"""Render original combat Foley. Pass --styles for the main technique sounds."""
import argparse
from pathlib import Path
import numpy as np
import soundfile as sf

RATE = 44100
TAU = 2 * np.pi
OUT = Path(__file__).resolve().parents[1] / 'public/audio/combat-artifacts-v1'
CUES = {
    'seal-press': 1.22, 'tide-blade': 1.30,
    'pearl-reflect': 1.18, 'pearl-ward': 1.16,
    'bell-ward': 1.05, 'mirror-ray': .91, 'vial-stream': .89, 'wind-cord': .93,
    'rift-draw': .28, 'star-pierce': .39, 'veil-slip': .40,
    'ink-rise': .29, 'crag-return': .44, 'tide-recall': .68,
}
STYLES = {
    'blade-pass': .224, 'blade-ring': .41, 'spring-return': .475,
    'breath-draw': .385, 'breath-cut': .44,
}


def render(cue, duration, seed):
    rng = np.random.default_rng(seed)
    time = np.arange(round(RATE * duration)) / RATE
    mix = np.zeros((len(time), 2))

    def add(voice, pan=0):
        angle = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        mix[:, 0] += voice * np.cos(angle)
        mix[:, 1] += voice * np.sin(angle)

    def tone(frequency):
        return np.sin(TAU * np.cumsum(np.broadcast_to(frequency, time.shape)) / RATE)

    def swell(at, width):
        return np.exp(-.5 * ((time - at) / width) ** 2)

    def ring(at, frequency, gain, decay, attack=.008, pan=0, slide=0):
        t = np.maximum(time - at, 0)
        env = -np.expm1(-t / attack) * np.exp(-t / decay)
        # The brief downward/upward bend ends at the nominal resonant frequency.
        phase = TAU * (frequency * t + slide * .042 * -np.expm1(-t / .042))
        add(gain * env * np.sin(phase), pan)

    def air(low, high):
        # Fresh band-limited noise per component, with soft shoulders on each band.
        spectrum = np.fft.rfft(rng.standard_normal(len(time)))
        f = np.fft.rfftfreq(len(time), 1 / RATE)
        gain = (1 - np.exp(-(f / low) ** 4)) * np.exp(-(f / high) ** 4)
        noise = np.fft.irfft(spectrum * gain, n=len(time))
        return noise / np.std(noise)

    if cue == 'rift-draw':
        # Air collapses into the near seam, leaving a brief vacuum before emergence.
        add(air(360, 2800) * swell(.112, .046) * .24, -.46)
        add(air(1800, 5610) * swell(.165, .025) * .14, -.36)
        ring(.083, 1175, .18, .038, pan=-.44, slide=-35)
        ring(.024, 294, .48, .071, pan=-.32, slide=34)
    elif cue in ('star-pierce', 'veil-slip'):
        add(air(950, 5200) * swell(.03, .013) * .26, .55)
        for hz, gain in [(294, .60), (1175, .41), (1762, .27), (2937, .12)]:
            ring(.018, hz, gain, .092, attack=.003, pan=.48, slide=hz * .012)
        if cue == 'veil-slip':
            add(.17 * air(160, 1100) * swell(.155, .067), -.56)
            ring(.125, 587, .43, .078, pan=-.51, slide=-18)
    elif cue == 'ink-rise':
        ring(.014, 165, .73, .103, pan=-.31, slide=38)
        ring(.017, 477, .28, .053, pan=-.24)
        add(.21 * air(90, 560) * swell(.163, .069), -.22)
        for i in range(7):
            ring(.028 + i*.023, rng.uniform(470, 840), .2, .019, slide=-45, pan=-.41)
    elif cue == 'crag-return':
        add(.32 * air(170, 1600) * swell(.026, .016), -.26)
        ring(.009, 97, .96, .125, attack=.004, slide=39)
        ring(.018, 241, .44, .093, slide=27)
        add(.22 * air(285, 2150) * swell(.161, .061), np.tanh((time - .11)*13)*.57)
        ring(.214, 147, .47, .065, pan=.46, slide=23)
    elif cue == 'blade-pass':
        add(.3 * air(950, 6500) * swell(.066, .029), -.4)
        add(.45 * tone(1420 - 3500*time) * swell(.092, .043), .3)
        ring(.07, 2217, .17, .05, pan=.23)
    elif cue == 'blade-ring':
        add(.36 * air(600, 4400) * swell(.027, .012), .39)
        for hz, gain, decay in [(247, .65, .054), (988, .5, .12), (1491, .33, .087), (3974, .12, .091)]:
            ring(.018, hz, gain, decay, attack=.002, pan=.18, slide=hz*.12)
        ring(.05, 1976, .22, .13, pan=-.16)
    elif cue == 'spring-return':
        add(.14 * air(1100, 4600) * swell(.126, .073), -.22)
        for at, hz, pan in [(.008, 494, -.46), (.083, 659, .14), (.174, 988, -.25)]:
            ring(at, hz, .65, .098, pan=pan, slide=-hz*.25)
            ring(at, hz*2.01, .15, .043, attack=.002, pan=pan)
            ring(at, hz*.5, .24, .084, pan=pan)
    elif cue == 'breath-draw':
        add(swell(.169, .079) * (.2 * air(150, 1300) + .42 * tone(92 + 520*time)), -.25)
        add(swell(.202, .069) * .22 * tone(185 + 1040*time), .08)
    elif cue == 'breath-cut':
        add(.22 * air(190, 3700) * swell(.043, .026), .24)
        add(.19 * air(100, 650) * swell(.123, .077), -.14)
        ring(.011, 71, .95, .107, attack=.004, slide=177)
        ring(.013, 146, .39, .098, slide=243)
        ring(.03, 587, .2, .112, pan=.31, slide=101)
    elif cue == 'seal-press':
        add(swell(.27, .14) * (.18 * air(85, 420) + .26 * tone(133 - 55 * time)), -.18)
        for hz, gain, decay in [(69, 1, .23), (105, .64, .19), (206, .40, .26), (337, .14, .18)]:
            ring(.54, hz, gain, decay, slide=hz * .45)
        add(.22 * swell(.55, .019) * air(230, 2300), .20)
        add(.10 * swell(.68, .09) * air(90, 610))
    elif cue == 'tide-recall':
        # One wave curling back towards the caster, no second sword contact.
        add(.26 * swell(.25, .123) * air(220, 1720), .6*np.tanh((.25-time)*9))
        ring(.14, 392, .29, .16, pan=.15)
        ring(.36, 294, .52, .13, attack=.035, pan=-.48)
        add(.10 * swell(.405, .091) * air(1300, 5600), -.48)
    elif cue == 'tide-blade':
        wash = air(380, 3200)
        add(wash * (.23 * swell(.36, .135) + .09 * swell(.76, .095)), .60 * np.sin(time * 6 - 1.5))
        add(.18 * swell(.44, .083) * tone(720 + 360 * time), np.tanh((time - .38) * 8) * .55)
        ring(.54, 720, .85, .15, pan=.34, slide=49)
        ring(.55, 1485, .28, .18, pan=.34)
        ring(.56, 2159, .21, .21, pan=.46)
        add(.09 * swell(.64, .055) * air(1600, 6200), .43)
    elif cue.startswith('pearl-'):
        for hz, gain in [(392, .43), (588, .32), (990, .14)]:
            add(gain * swell(.28, .15) * tone(hz * (1 + .008 * np.sin(12 * time))))
        if cue == 'pearl-reflect':
            for hz, gain in [(1175, .68), (1760, .32), (2349, .13)]:
                ring(.54, hz, gain, .20, pan=.4, slide=-hz * .11)
            add(.12 * swell(.60, .048) * air(950, 4500), .50)
        else:
            ring(.51, 392, .55, .23, attack=.035)
            ring(.53, 294, .38, .23, attack=.06)
            add(.055 * swell(.55, .11) * air(180, 840))
    elif cue == 'bell-ward':
        ring(.05, 233, .29, .18, attack=.035)
        for hz, gain, decay in [(177, .79, .30), (373, .49, .31), (473, .42, .22), (822, .21, .19), (1380, .12, .12)]:
            ring(.408, hz, gain, decay, attack=.004, pan=.13)
        add(.13 * swell(.417, .012) * air(650, 2900))
    elif cue == 'mirror-ray':
        add(.21 * swell(.19, .09) * tone(1250 + 540 * time))
        add(.14 * swell(.40, .085) * air(1500, 5500), .27)
        for hz, gain in [(1580, .58), (2170, .33), (3167, .17)]:
            ring(.42, hz, gain, .13, slide=-26, pan=.29)
    elif cue == 'vial-stream':
        add(.14 * swell(.39, .14) * air(330, 1450), .08)
        for i, at in enumerate([.04, .17, .28, .37, .45, .51, .60, .72]):
            hz = rng.uniform(395, 800)
            ring(at, hz, rng.uniform(.43, .72), .044, attack=.003, pan=.3 * np.sin(i), slide=-hz * .52)
            ring(at, hz * .50, .2, .055, slide=-hz * .2)
    elif cue == 'wind-cord':
        add(air(750, 4000) * (.19 * swell(.18, .068) + .27 * swell(.435, .065)), np.sin(time * 11 - 2) * .56)
        for hz, gain in [(177, .70), (354, .39), (531, .26), (885, .12)]:
            ring(.53, hz, gain, .11, attack=.003, pan=.34, slide=hz * .13)
        add(.26 * swell(.537, .009) * air(900, 6100), .42)
        add(.13 * swell(.59, .048) * air(330, 1800), -.26)

    # Suppress boundary clicks and preserve headroom for UI and score voices.
    mix *= (np.clip(time / .012, 0, 1) * np.clip((duration - time) / .065, 0, 1))[:, None]
    peak, rms = np.max(np.abs(mix)), np.sqrt(np.mean(mix ** 2))
    target = .095 if cue == 'pearl-ward' else .13
    mix *= min(.73 / peak, target / rms)
    return mix


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--styles', action='store_true')
    if parser.parse_args().styles:
        OUT = OUT.with_name('combat-styles-v1')
        CUES = STYLES
    OUT.mkdir(parents=True, exist_ok=True)
    masters = OUT.parents[2] / 'audio-masters' / OUT.name
    masters.mkdir(parents=True, exist_ok=True)
    for seed, (cue, duration) in enumerate(CUES.items(), start=6190):
        signal = render(cue, duration, seed)
        sf.write(masters / f'{cue}.wav', signal, RATE, subtype='PCM_16')
        sf.write(OUT / f'{cue}.ogg', signal, RATE, format='OGG', subtype='VORBIS')
