"""Builds the three CrazyGames covers as key art from the hero illustrations in art-src/.

Usage (repo root): python crazygames/emberstair/covers/make_covers.py
Title band drawing follows itch-games/tools/make_covers.py.
"""
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = Path("C:/Windows/Fonts/georgiab.ttf")
TITLE = "Emberstair"
OUT = Path("crazygames/emberstair/covers")
ART = Path("art-src")
# cover size -> heroes as (file stem, center x fraction, height fraction of cover, top y fraction)
COVERS = {
    "1920x1080": [("ashwalker", 0.70, 1.25, -0.02), ("hearthguard", 0.32, 1.30, -0.04)],
    "800x1200": [("ashwalker", 0.72, 0.80, 0.02), ("hearthguard", 0.40, 0.95, 0.00)],
    "800x800": [("ashwalker", 0.72, 1.15, -0.02), ("hearthguard", 0.33, 1.25, -0.04)],
}


def backdrop(w: int, h: int) -> Image.Image:
    glow = Image.new("RGB", (w, h), (14, 12, 14))
    draw = ImageDraw.Draw(glow)
    for r in range(max(w, h), 0, -8):
        t = 1 - r / max(w, h)
        draw.ellipse((w / 2 - r, h * 0.85 - r, w / 2 + r, h * 0.85 + r), fill=(int(14 + 90 * t ** 2), int(12 + 34 * t ** 2), 14))
    rng = random.Random(7)
    sparks = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(sparks)
    for _ in range(w * h // 9000):
        x, y, s = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(1, 3.2)
        sdraw.ellipse((x - s, y - s, x + s, y + s), fill=(255, rng.randint(110, 170), 50, rng.randint(120, 230)))
    sparks = Image.alpha_composite(sparks.filter(ImageFilter.GaussianBlur(3)), sparks)
    return Image.alpha_composite(glow.convert("RGBA"), sparks)


def feather(size: tuple) -> Image.Image:
    w, h = size
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).ellipse((w * 0.08, h * 0.02, w * 0.92, h * 1.25), fill=255)
    return mask.filter(ImageFilter.GaussianBlur(min(w, h) // 10))


def key_art(w: int, h: int, heroes: list) -> Image.Image:
    canvas = backdrop(w, h)
    for stem, cx, hf, top in heroes:
        src = Image.open(ART / f"{stem}.png").convert("RGBA")
        th = int(h * hf)
        tw = int(src.width * th / src.height)
        hero = src.resize((tw, th), Image.LANCZOS)
        hero.putalpha(feather(hero.size))
        canvas.alpha_composite(hero, (int(w * cx - tw / 2), int(h * top)))
    return canvas.convert("RGB")


def title_band(img: Image.Image) -> Image.Image:
    w, h = img.size
    band_h = int(h * 0.30)
    shade = Image.new("L", (1, band_h))
    for y in range(band_h):
        shade.putpixel((0, y), int(220 * (y / band_h) ** 1.4))
    out = img.copy()
    out.paste(Image.new("RGB", (w, band_h), (0, 0, 0)), (0, h - band_h), shade.resize((w, band_h)))

    size = int(min(w * 0.11, h * 0.12))
    draw = ImageDraw.Draw(out)
    while True:
        font = ImageFont.truetype(str(FONT), size)
        box = draw.textbbox((0, 0), TITLE, font=font)
        tw, th = box[2] - box[0], box[3] - box[1]
        if tw <= w * 0.88:
            break
        size = int(size * 0.92)
    x = (w - tw) // 2 - box[0]
    y = h - int(h * 0.06) - th - box[1]
    glow = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).text((x, y), TITLE, font=font, fill=(255, 120, 40, 200))
    glow = glow.filter(ImageFilter.GaussianBlur(size // 8))
    out = Image.alpha_composite(out.convert("RGBA"), glow)
    ImageDraw.Draw(out).text((x, y), TITLE, font=font, fill=(255, 236, 200, 255))
    return out.convert("RGB")


def main() -> None:
    for name, heroes in COVERS.items():
        w, h = (int(v) for v in name.split("x"))
        path = OUT / f"cover-{name}.png"
        title_band(key_art(w, h, heroes)).save(path, optimize=True)
        print(path, Image.open(path).size, f"{path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
