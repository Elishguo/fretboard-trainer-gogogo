"""Rasterize public/logo.svg into the PWA icon set. Requires rsvg-convert."""

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
LOGO = PUBLIC / "logo.svg"

SIZES = {
    "favicon-32.png": 32,
    "apple-touch-icon.png": 180,
    "pwa-192.png": 192,
    "pwa-512.png": 512,
    "pwa-512-maskable.png": 512,
}


def main() -> None:
    if not LOGO.is_file():
        raise SystemExit(f"missing {LOGO}")
    shutil.copyfile(LOGO, PUBLIC / "favicon.svg")
    for name, size in SIZES.items():
        dest = PUBLIC / name
        subprocess.run(
            ["rsvg-convert", "-w", str(size), "-h", str(size), str(LOGO), "-o", str(dest)],
            check=True,
        )
        print(dest.relative_to(ROOT), size)


if __name__ == "__main__":
    main()
