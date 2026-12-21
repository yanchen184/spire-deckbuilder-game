"""Builds the three CrazyGames covers from the battle screenshots taken by shoot.mjs.

Usage (repo root): python crazygames/emberstair/covers/make_covers.py <shots-dir>
Title band drawing follows itch-games/tools/make_covers.py.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = Path("C:/Windows/Fonts/georgiab.ttf")
TITLE = "Emberstair"
OUT = Path("crazygames/emberstair/covers")
# cover size -> (source shot, crop box x, y, w, h in source pixels)
COVERS = {
    "1920x1080": ("wide", (0, 0, 1920, 1080)),
    "800x1200": ("tall", (0, 0, 800, 1200)),
    "800x800": ("square", (0, 0, 800, 800)),
}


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


def main(shots: Path) -> None:
    for name, (shot, (x, y, cw, ch)) in COVERS.items():
        src = Image.open(shots / f"{shot}.png").convert("RGB")
        size = tuple(int(v) for v in name.split("x"))
        frame = src.crop((x, y, x + cw, y + ch)).resize(size, Image.LANCZOS)
        path = OUT / f"cover-{name}.png"
        title_band(frame).save(path, optimize=True)
        print(path, Image.open(path).size, f"{path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
