"""Convert art-src/raw/<kind>/<id>.png to src/assets/art/<kind>/<id>.webp."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / 'art-src' / 'raw'
OUT = ROOT / 'src' / 'assets' / 'art'

for png in sorted(RAW.glob('*/*.png')):
    dest = OUT / png.parent.name / f'{png.stem}.webp'
    dest.parent.mkdir(parents=True, exist_ok=True)
    Image.open(png).save(dest, 'WEBP', quality=88, method=6)
    print(f'{dest.relative_to(ROOT)} {dest.stat().st_size // 1024}KB')
