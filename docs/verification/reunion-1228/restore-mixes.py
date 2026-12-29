"""Rebuild the seven historical mixes in a new folder from the pre-edit git objects."""
import csv
import io
from pathlib import Path
import subprocess
import sys

import numpy as np
import scipy.ndimage as ndi
import scipy.signal as sig
import soundfile as sf


def render(path, num, dest):
    original = subprocess.check_output(["git", "show", "526c3a68:" + path])
    x, rate = sf.read(io.BytesIO(original), dtype="float32", always_2d=True)
    loop = num == 102
    if loop:
        x = np.pad(x, ((8192, 8192), (0, 0)), mode="wrap")
    size = 4096 if loop else 2048
    window = dict(nperseg=size, noverlap=size * 3 // 4)
    freq, _, z = sig.stft(x.T, rate, **window)
    power = (np.abs(z) ** 2).mean(axis=0)
    floor = ndi.percentile_filter(power, 40, (17, 3))
    ratio = ndi.gaussian_filter(power, (0.8, 1)) / (ndi.gaussian_filter(floor, (2, 2)) + 1e-13)
    preserve = np.clip((np.log10(ratio + 0.01) - 0.7) / 1.2, 0, 1)
    mask = ndi.gaussian_filter(ndi.maximum_filter(preserve, (3, 3)), (1, 1.5))
    low, width, amount = {102: (230, 140, 0.92), 29: (1700, 1100, 0.78)}.get(num, (520, 320, 0.87))
    mask = np.maximum(np.clip((low - freq[:, None]) / width, 0, 1), mask)
    z *= 1 - amount * (1 - mask)
    y = sig.istft(z, rate, **window)[1].T[:len(x)]
    if loop:
        y = y[8192:-8192]
    sf.write(dest / Path(path).name, y, rate, subtype="VORBIS", compression_level=0.6)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=False)
    with Path(__file__).with_name("music.csv").open(encoding="utf-8") as source:
        for row in csv.DictReader(source):
            if row["处理方式"] == "混音处理":
                render(row["文件"], int(row["编号"]), out)
