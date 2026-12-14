"""Draw original PWA icons. No third-party assets."""

import struct
import zlib
from pathlib import Path


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int) -> None:
    rows = [draw_row(size, y) for y in range(size)]
    raw = b"".join(b"\x00" + row for row in rows)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def draw_row(size: int, y: int) -> bytes:
    radius = size * 0.22
    row = bytearray()
    for x in range(size):
        row.extend(pixel(size, x, y, radius))
    return bytes(row)


def pixel(size: int, x: int, y: int, radius: float) -> bytes:
    if outside_round_rect(x + 0.5, y + 0.5, size, radius):
        return bytes((0, 0, 0, 0))
    t = y / max(1, size - 1)
    r = mix(244, 200, t)
    g = mix(215, 136, t)
    b = mix(174, 76, t)
    # Nut
    if size * 0.16 < x < size * 0.22 and size * 0.16 < y < size * 0.84:
        r, g, b = 251, 246, 238
    # Six strings
    centers = [0.28, 0.38, 0.48, 0.58, 0.68, 0.76]
    widths = [0.018, 0.015, 0.012, 0.01, 0.008, 0.007]
    for center, width in zip(centers, widths):
        if size * 0.2 < x < size * 0.86 and abs(y / size - center) < width:
            r, g, b = 90, 67, 50
    # Known-note dot
    cx, cy, rad = size * 0.58, size * 0.48, size * 0.075
    if (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad:
        r, g, b = 47, 143, 98
    return bytes((r, g, b, 255))


def outside_round_rect(x: float, y: float, size: int, radius: float) -> bool:
    dx = 0.0
    dy = 0.0
    if x < radius:
        dx = radius - x
    elif x > size - radius:
        dx = x - (size - radius)
    if y < radius:
        dy = radius - y
    elif y > size - radius:
        dy = y - (size - radius)
    return dx * dx + dy * dy > radius * radius


def mix(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


if __name__ == "__main__":
    public = Path(__file__).resolve().parents[1] / "public"
    write_png(public / "pwa-192.png", 192)
    write_png(public / "pwa-512.png", 512)
    write_png(public / "apple-touch-icon.png", 180)
