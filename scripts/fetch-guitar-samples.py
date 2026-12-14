"""Download FluidR3 steel-string notes and trim them for the app.

Source: https://github.com/gleitz/midi-js-soundfonts (FluidR3_GM acoustic_guitar_steel-mp3)
License: CC BY 3.0 — see public/samples/CREDITS.md
"""

from __future__ import annotations

import struct
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "samples" / "guitar"
BASE = "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/acoustic_guitar_steel-mp3"
FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
MIN_MIDI = 40  # E2
MAX_MIDI = 86  # D6, high E fret 22


def fluid_name(midi: int) -> str:
    return f"{FLATS[midi % 12]}{midi // 12 - 1}"


def expected_hz(midi: int) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def download(midi: int, dest: Path) -> None:
    url = f"{BASE}/{fluid_name(midi)}.mp3"
    urllib.request.urlretrieve(url, dest)


def trim(src: Path, dest: Path) -> None:
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(src),
            "-t",
            "1.35",
            "-af",
            "afade=t=in:st=0:d=0.008,afade=t=out:st=1.2:d=0.14",
            "-ac",
            "1",
            "-ar",
            "44100",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "96k",
            str(dest),
        ]
    )


def fundamental(path: Path) -> float:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "22050", "-f", "f32le", "-"],
    )
    samples = struct.unpack("<" + "f" * (len(raw) // 4), raw)
    rate = 22050
    start = int(rate * 0.08)
    window = samples[start : start + rate]
    if len(window) < rate // 2:
        window = samples
    # Autocorrelation around the plausible guitar range.
    best_lag = 0
    best = -1.0
    min_lag = int(rate / 1200)
    max_lag = int(rate / 70)
    for lag in range(min_lag, max_lag):
        score = 0.0
        for i in range(0, len(window) - lag, 4):
            score += window[i] * window[i + lag]
        if score > best:
            best = score
            best_lag = lag
    return rate / best_lag if best_lag else 0.0


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = OUT / "_src"
    tmp.mkdir(exist_ok=True)
    checked = [40, 45, 64, 69, 86]
    for midi in range(MIN_MIDI, MAX_MIDI + 1):
        src = tmp / f"{midi}.mp3"
        dest = OUT / f"{midi}.mp3"
        if not src.exists() or src.stat().st_size < 1000:
            download(midi, src)
        trim(src, dest)
        if midi in checked:
            heard = fundamental(dest)
            target = expected_hz(midi)
            cents = 1200 * __import__("math").log2(heard / target) if heard else 999
            print(f"{fluid_name(midi):4} midi {midi} target {target:7.2f} Hz heard {heard:7.2f} Hz {cents:+.1f} cents")
            if abs(cents) > 40:
                raise SystemExit(f"pitch check failed for {midi}")
    for leftover in tmp.glob("*.mp3"):
        leftover.unlink()
    tmp.rmdir()
    total = sum(p.stat().st_size for p in OUT.glob("*.mp3"))
    print(f"{MAX_MIDI - MIN_MIDI + 1} files, {total / 1024:.0f} KiB")


if __name__ == "__main__":
    main()
