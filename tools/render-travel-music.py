"""Render the original travel cues with numpy and soundfile (Vorbis support)."""
from pathlib import Path

import numpy as np
import soundfile as sf

RATE = 44_100
OUTPUT = Path(__file__).resolve().parents[1] / "public/audio/journey-v1"


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def tone(midi, seconds, instrument):
    t = time(seconds)
    phase = 2 * np.pi * 440 * 2 ** ((midi - 69) / 12) * t
    tail = np.clip((seconds - t) / 0.15, 0, 1)
    if instrument == "pluck":
        harmonics = (np.sin(phase) + 0.30 * np.sin(2.01 * phase) * np.exp(-5 * t)
                     + 0.11 * np.sin(3 * phase) * np.exp(-8 * t))
        return harmonics * np.minimum(1, t / 0.012) * np.exp(-3.5 * t) * tail
    vibrato = np.minimum(0.16, t * 0.42) * np.sin(2 * np.pi * 4.4 * t)
    return (np.sin(phase + vibrato) + 0.17 * np.sin(2 * phase)) * np.minimum(1, t / 0.22) * tail


def add(stereo, signal, at, level, pan):
    start = round(RATE * at)
    end = min(len(stereo), start + len(signal))
    stereo[start:end] += level * signal[:end - start, None] * (
        (1 - pan) ** 0.5, (1 + pan) ** 0.5
    )


def score(name, duration, melody, bass, air, fade_at):
    t = time(duration)
    stereo = np.zeros((len(t), 2))
    for i, (at, midi, length) in enumerate(melody):
        signal = tone(midi, length, "air" if air else "pluck")
        pan = 0.16 if i % 2 else -0.16
        add(stereo, signal, at, 0.12 if air else 0.17, pan)
        add(stereo, signal, at + 0.19, 0.019, -pan)
        add(stereo, signal, at + 0.37, 0.010, pan)
    for at, midi, upper in bass:
        add(stereo, tone(midi, 1.45, "pluck"), at, 0.104, -0.24)
        add(stereo, tone(upper, 1.25, "pluck"), at + 0.25, 0.064, 0.27)
    stereo *= np.clip((duration - t) / (duration - fade_at), 0, 1)[:, None] ** 1.7
    sf.write(OUTPUT / f"{name}.ogg", stereo, RATE, subtype="VORBIS")


def effects():
    rng = np.random.default_rng(806)
    for name, seconds, frequency, span in [
        ("void-lift", 0.92, 97, 124),
        ("void-touchdown", 0.67, 188, -79),
    ]:
        t = time(seconds)
        phase = 2 * np.pi * (frequency * t + span * t * t / (2 * seconds))
        envelope = np.sin(np.pi * t / seconds) ** 2
        signal = 0.17 * envelope * (np.sin(phase) + 0.24 * np.sin(2 * phase))
        sf.write(OUTPUT / f"{name}.ogg", signal, RATE, subtype="VORBIS")
    t = time(0.74)
    noise = np.convolve(rng.normal(0, 1, len(t)), np.hanning(27) / 13, mode="same")
    motion = np.zeros(len(t))
    for at, weight in [(0.08, 1.0), (0.40, 0.77)]:
        elapsed = np.maximum(0, t - at)
        attack = np.minimum(1, elapsed / 0.016) * np.exp(-18 * elapsed)
        motion += weight * attack * (0.24 * noise + 0.19 * np.sin(2 * np.pi * 86 * elapsed))
    sf.write(OUTPUT / "trail-step.ogg", motion, RATE, subtype="VORBIS")


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    # A rising D-A-B-D figure opens the first flight. Later flights keep its intervals.
    score("first-sword-flight", 9.4, [
        (0.83, 62, 0.72), (1.38, 69, 0.86), (1.98, 71, 0.98), (2.66, 74, 1.39),
        (3.85, 76, 0.96), (4.58, 74, 1.12), (5.57, 69, 1.27), (6.59, 66, 1.25), (7.43, 62, 1.50),
    ], [(0.24, 50, 57), (1.73, 54, 62), (3.03, 55, 62), (4.59, 57, 66), (6.18, 54, 62), (7.42, 50, 57)], True, 7.65)
    score("sword-road", 9.4, [
        (0.65, 62, 0.72), (1.22, 69, 0.72), (1.78, 71, 0.76), (2.30, 74, 0.93),
        (3.36, 74, 0.8), (3.92, 71, 0.84), (4.51, 69, 1.0), (5.77, 66, 1.12), (6.84, 62, 1.4),
    ], [(0.26, 50, 57), (2.48, 54, 62), (4.54, 57, 64), (6.86, 50, 57)], False, 7.44)
    score("cloud-road", 9.4, [
        (0.88, 50, 1.43), (2.09, 57, 1.57), (3.48, 59, 1.29), (4.54, 62, 1.64),
        (5.88, 66, 1.0), (6.68, 64, 1.4), (7.57, 62, 1.4),
    ], [(0.31, 43, 50), (2.48, 47, 54), (4.43, 45, 57), (7.08, 38, 50)], True, 7.65)
    score("void-road", 9.4, [
        (0.95, 62, 1.65), (2.22, 69, 1.77), (4.02, 71, 1.89),
        (5.73, 74, 1.61), (7.03, 62, 1.85),
    ], [(0.38, 38, 57), (4.11, 42, 62), (6.98, 38, 57)], True, 7.55)
    score("sailing-road", 8.4, [
        (0.65, 64, 0.86), (1.34, 66, 0.88), (2.02, 69, 1.31), (3.32, 66, 0.92),
        (4.02, 64, 0.92), (4.78, 62, 1.20), (6.09, 57, 1.27), (6.80, 62, 1.49),
    ], [(0.34, 50, 57), (1.91, 54, 59), (3.44, 47, 57), (4.98, 45, 57), (6.59, 50, 57)], False, 6.85)
    effects()
