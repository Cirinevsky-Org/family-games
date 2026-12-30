"""Rasterize Natural Earth's ne_110m_land.geojson into the offline game map.

Run python globe.py <path to GeoJSON> with Pillow and NumPy. See CREDITS.md.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

width, height = 1536, 768
scale = width / 360
land = Image.new("L", (2 * width, 2 * height))
draw = ImageDraw.Draw(land)
for feature in json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["features"]:
    geometry = feature["geometry"]
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        polygons = [polygons]
    for rings in polygons:
        for i, ring in enumerate(rings):
            draw.polygon([((x + 180) * 2 * scale, (90 - y) * 2 * scale) for x, y in ring], 255 if i == 0 else 0)

land = land.resize((width, height), Image.Resampling.LANCZOS)
mask = np.asarray(land) / 255
y, x = np.indices(mask.shape)
lat = 90 - (y + 0.5) / scale
lon = (x + 0.5) / scale - 180
rng = np.random.default_rng(42)


def noise(size):
    grid = rng.integers(0, 256, (size, size * 2), dtype=np.uint8)
    grid[:, -1] = grid[:, 0]
    return np.asarray(Image.fromarray(grid).resize(land.size, Image.Resampling.BICUBIC)) / 255 - 0.5


def mix(a, b, weight):
    t = np.clip(weight, 0, 1)[..., None]
    return (1 - t) * a + t * b


def blur(radius):
    # Wrap the coast at the date line.
    padded = np.pad(np.asarray(land), ((0, 0), (40, 40)), mode="wrap")
    return np.asarray(Image.fromarray(padded).filter(ImageFilter.GaussianBlur(radius)))[:, 40:-40] / 255


variation = noise(10) + 0.45 * noise(30) + 0.18 * noise(95)
ocean = mix([20, 84, 192], [18, 163, 232], 0.7 - abs(lat) / 125 + 0.46 * variation)
ocean = mix(ocean, [45, 217, 240], blur(11) * 1.8)
ocean = mix(ocean, [174, 250, 246], blur(2) * 1.8)
ground = mix([26, 154, 97], [163, 220, 75], 0.46 + variation + 0.22 * np.sin(lat / 6))
# Illustrative colour bands, not land cover measurements.
for cx, cy, rx, ry in [(15, 23, 35, 10), (47, 24, 14, 11), (134, -25, 16, 10), (103, 42, 18, 7), (-111, 32, 9, 7), (20, -23, 8, 9)]:
    arid = 1 - ((lon - cx) / rx) ** 2 - ((lat - cy) / ry) ** 2
    ground = mix(ground, [255, 195, 91], 1.5 * arid + 0.4 * variation)
ice = np.maximum((abs(lat) - 62) / 12, (lat - 57) / 8 * ((lon > -57) & (lon < -25)))
ground = mix(ground, [230, 249, 255], ice + 0.24 * variation)
ground = mix(ground, [255, 238, 153], (1 - blur(1.6)) * 1.4 * (abs(lat) < 60))
chart = Image.fromarray(mix(ocean, ground, mask).astype(np.uint8))
pen = ImageDraw.Draw(chart, "RGBA")
for _ in range(1250):
    u, v = rng.integers([5, 6], [width - 10, height - 6]).tolist()
    if mask[v, u - 4:u + 9].max() < 0.1:
        pen.line((u, v, u + 5, v), fill=(197, 250, 255, 95), width=2)
assets = Path(__file__).parent.parent / "assets"
chart.save(assets / "earth.webp", quality=90, method=6)
chart.resize((192, 96), Image.Resampling.LANCZOS).save(assets / "atlas.webp", quality=85, method=6)
